import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Text } from 'react-native';

import { ExpenseFormFields } from '@/components/ExpenseFormFields';
import { Button } from '@/components/ui/Button';
import { LoadingScreen, Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { useExpenseSplitForm } from '@/hooks/useExpenseSplitForm';
import { useExpense, useTrip } from '@/hooks/useTrip';
import { replaceExpenseSplits } from '@/lib/expense-mutations';
import { syncExpenseReceipt } from '@/lib/receipts';
import { centsToAmount, parseAmountToCents, resolveExpenseShares } from '@/lib/splits';
import { supabase } from '@/lib/supabase';

export default function EditExpenseScreen() {
  const { id, expenseId } = useLocalSearchParams<{ id: string; expenseId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const tripQuery = useTrip(id);
  const expenseQuery = useExpense(id, expenseId);

  const trip = tripQuery.data;
  const expense = expenseQuery.expense;
  const members = trip?.trip_members ?? [];

  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [amountStr, setAmountStr] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [receiptLocalUri, setReceiptLocalUri] = useState<string | null>(null);
  const [receiptMimeType, setReceiptMimeType] = useState<string | null>(null);
  const [receiptRemoved, setReceiptRemoved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const {
    splitWith,
    splitMode,
    shareAmounts,
    toggleSplit,
    changeSplitMode,
    updateShareAmount,
    loadFromExpense,
  } = useExpenseSplitForm(amountStr, paidBy);

  useEffect(() => {
    if (!expense || initialized) return;
    setDescription(expense.description || '');
    setCurrency(expense.currency || trip?.currency || 'USD');
    setAmountStr(String(Number(expense.amount)));
    setPaidBy(expense.paid_by);
    loadFromExpense(expense);
    setInitialized(true);
  }, [expense, initialized, loadFromExpense, trip?.currency]);

  const handleSave = async () => {
    if (!id || !expenseId || !trip || !expense) return;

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

    const { error: expenseError } = await supabase
      .from('expenses')
      .update({
        paid_by: paidBy,
        amount: centsToAmount(cents),
        currency,
        description: description.trim() || 'Expense',
      })
      .eq('id', expenseId);

    if (expenseError) {
      setSaving(false);
      Alert.alert('Error', expenseError.message);
      return;
    }

    const { error: splitsError } = await replaceExpenseSplits(expenseId, resolved.shares);

    if (splitsError) {
      setSaving(false);
      Alert.alert('Error', splitsError.message);
      return;
    }

    const receiptChanged =
      receiptRemoved || !!(receiptLocalUri && receiptMimeType);
    if (receiptChanged) {
      const { error: receiptError } = await syncExpenseReceipt({
        tripId: id,
        expenseId,
        localUri: receiptLocalUri,
        localMimeType: receiptMimeType,
        removed: receiptRemoved,
        previousPath: expense.receipt_path ?? null,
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

  if (tripQuery.isLoading || expenseQuery.isLoading) return <LoadingScreen />;

  if (!trip || !expense) {
    return (
      <Screen>
        <Text style={{ color: theme.danger }}>Expense not found</Text>
      </Screen>
    );
  }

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
        receiptPath={receiptRemoved ? null : (expense.receipt_path ?? null)}
        receiptLocalUri={receiptLocalUri}
        onReceiptPick={(uri, mimeType) => {
          setReceiptLocalUri(uri);
          setReceiptMimeType(mimeType);
          setReceiptRemoved(false);
        }}
        onReceiptRemove={() => {
          setReceiptLocalUri(null);
          setReceiptMimeType(null);
          setReceiptRemoved(true);
        }}
        receiptDisabled={saving}
      />
      <Button title={saving ? 'Saving…' : 'Save changes'} onPress={handleSave} disabled={saving} />
    </Screen>
  );
}
