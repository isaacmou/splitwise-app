import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { ExpenseFormFields } from '@/components/ExpenseFormFields';
import { Button } from '@/components/ui/Button';
import { LoadingScreen, Screen } from '@/components/ui/Screen';
import { useAuth } from '@/contexts/AuthContext';
import { useExpenseSplitForm } from '@/hooks/useExpenseSplitForm';
import { useTrip } from '@/hooks/useTrip';
import { replaceExpenseSplits } from '@/lib/expense-mutations';
import { syncExpenseReceipt } from '@/lib/receipts';
import { centsToAmount, parseAmountToCents, resolveExpenseShares } from '@/lib/splits';
import { supabase } from '@/lib/supabase';

export default function AddExpenseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data: trip, isLoading } = useTrip(id);

  const members = trip?.trip_members ?? [];
  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [amountStr, setAmountStr] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [receiptLocalUri, setReceiptLocalUri] = useState<string | null>(null);
  const [receiptMimeType, setReceiptMimeType] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const {
    splitWith,
    setSplitWith,
    splitMode,
    shareAmounts,
    toggleSplit,
    changeSplitMode,
    updateShareAmount,
  } = useExpenseSplitForm(amountStr, paidBy);

  useEffect(() => {
    if (trip?.currency) setCurrency(trip.currency);
  }, [trip?.currency]);

  useEffect(() => {
    if (members.length && !paidBy && user) {
      setPaidBy(user.id);
      setSplitWith(members.map((m) => m.user_id));
    }
  }, [members, paidBy, user, setSplitWith]);

  const handleSave = async () => {
    if (!id || !trip || !user) return;

    const cents = parseAmountToCents(amountStr);
    if (cents === null) {
      Alert.alert('Invalid amount', 'Enter a positive amount (e.g. 50+12.5 or 100/2).');
      return;
    }
    if (!paidBy || !members.some((m) => m.user_id === paidBy)) {
      Alert.alert('Select payer', 'Choose who paid.');
      return;
    }
    const resolved = resolveExpenseShares(cents, splitWith, paidBy, splitMode, shareAmounts);
    if ('error' in resolved) {
      Alert.alert('Invalid split', resolved.error);
      return;
    }

    setSaving(true);

    const { data: expense, error: expenseError } = await supabase
      .from('expenses')
      .insert({
        trip_id: id,
        paid_by: paidBy,
        amount: centsToAmount(cents),
        currency,
        description: description.trim() || 'Expense',
      })
      .select()
      .single();

    if (expenseError || !expense) {
      setSaving(false);
      Alert.alert('Error', expenseError?.message ?? 'Could not save expense');
      return;
    }

    const { error: splitsError } = await replaceExpenseSplits(expense.id, resolved.shares);

    if (splitsError) {
      setSaving(false);
      Alert.alert('Error', splitsError.message);
      return;
    }

    if (receiptLocalUri && receiptMimeType) {
      const { error: receiptError } = await syncExpenseReceipt({
        tripId: id,
        expenseId: expense.id,
        localUri: receiptLocalUri,
        localMimeType: receiptMimeType,
        removed: false,
        previousPath: null,
      });

      if (receiptError) {
        setSaving(false);
        Alert.alert('Receipt not saved', receiptError.message);
        return;
      }
    }

    setSaving(false);

    queryClient.invalidateQueries({ queryKey: ['expenses', id] });
    queryClient.invalidateQueries({ queryKey: ['trip', id] });
    router.back();
  };

  if (isLoading) return <LoadingScreen />;

  return (
    <Screen scroll>
      <ExpenseFormFields
        currency={currency}
        onCurrencyChange={setCurrency}
        members={members}
        description={description}
        onDescriptionChange={setDescription}
        amountStr={amountStr}
        onAmountChange={setAmountStr}
        paidBy={paidBy}
        onPaidByChange={setPaidBy}
        splitWith={splitWith}
        onToggleSplit={toggleSplit}
        splitMode={splitMode}
        onSplitModeChange={changeSplitMode}
        shareAmounts={shareAmounts}
        onShareAmountChange={updateShareAmount}
        receiptPath={null}
        receiptLocalUri={receiptLocalUri}
        onReceiptPick={(uri, mimeType) => {
          setReceiptLocalUri(uri);
          setReceiptMimeType(mimeType);
        }}
        onReceiptRemove={() => {
          setReceiptLocalUri(null);
          setReceiptMimeType(null);
        }}
        receiptDisabled={saving}
      />
      <Button title={saving ? 'Saving…' : 'Save expense'} onPress={handleSave} disabled={saving} />
    </Screen>
  );
}
