import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import { PayerPicker } from '@/components/MemberPicker';
import { Button } from '@/components/ui/Button';
import { AmountInput } from '@/components/ui/AmountInput';
import { Input } from '@/components/ui/Input';
import { LoadingScreen, Screen } from '@/components/ui/Screen';
import { CURRENCIES, normalizeCurrencyCode } from '@/constants/currencies';
import { theme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useTrip } from '@/hooks/useTrip';
import { centsToAmount, parseAmountToCents } from '@/lib/splits';
import { supabase } from '@/lib/supabase';

export default function SettleUpScreen() {
  const { id, from, to, amount, currency: currencyParam } = useLocalSearchParams<{
    id: string;
    from?: string;
    to?: string;
    amount?: string;
    currency?: string;
  }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data: trip, isLoading } = useTrip(id);

  const members = trip?.trip_members ?? [];
  const [fromUserId, setFromUserId] = useState('');
  const [toUserId, setToUserId] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [amountStr, setAmountStr] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (trip?.currency) setCurrency(currencyParam || trip.currency);
  }, [trip?.currency, currencyParam]);

  useEffect(() => {
    if (!members.length) return;
    if (from && members.some((m) => m.user_id === from)) setFromUserId(from);
    else if (user) setFromUserId(user.id);
    else setFromUserId('');
    if (to && members.some((m) => m.user_id === to)) setToUserId(to);
    else setToUserId('');
    setAmountStr(amount ?? '');
    setNote('');
  }, [members, from, to, amount, user]);

  const handleSave = async () => {
    if (!id || !trip || !user) return;

    const cents = parseAmountToCents(amountStr);
    if (cents === null) {
      Alert.alert('Invalid amount', 'Enter a positive amount (e.g. 50+12.5 or 100/2).');
      return;
    }
    if (!fromUserId || !toUserId) {
      Alert.alert('Select people', 'Choose who paid and who received.');
      return;
    }
    if (fromUserId === toUserId) {
      Alert.alert('Different people', 'Payer and recipient must be different.');
      return;
    }

    setSaving(true);

    const { error } = await supabase.from('payments').insert({
      trip_id: id,
      from_user_id: fromUserId,
      to_user_id: toUserId,
      amount: centsToAmount(cents),
      currency,
      note: note.trim(),
      created_by: user.id,
    });

    setSaving(false);

    if (error) {
      Alert.alert('Error', error.message);
      return;
    }

    queryClient.invalidateQueries({ queryKey: ['payments', id] });
    queryClient.invalidateQueries({ queryKey: ['expenses', id] });
    router.back();
  };

  if (isLoading) return <LoadingScreen />;

  return (
    <Screen scroll>
      <PayerPicker
        members={members}
        selectedId={fromUserId}
        onSelect={setFromUserId}
        label="Who paid?"
      />
      <PayerPicker
        members={members}
        selectedId={toUserId}
        onSelect={setToUserId}
        label="Who received?"
      />
      <Input
        label="Currency (ISO code)"
        value={currency}
        onChangeText={(t) => setCurrency(normalizeCurrencyCode(t))}
        placeholder="USD"
        autoCapitalize="characters"
      />
      <Text style={styles.hint}>Common: {CURRENCIES.join(', ')}</Text>
      <AmountInput
        label={`Amount (${currency})`}
        value={amountStr}
        onChangeText={setAmountStr}
      />
      <Input
        label="Note (optional)"
        value={note}
        onChangeText={setNote}
        placeholder="Cash, Venmo, bank transfer…"
      />
      <Button
        title={saving ? 'Saving…' : 'Record payment'}
        onPress={handleSave}
        disabled={saving}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: {
    marginTop: -8,
    marginBottom: 16,
    fontSize: 13,
    color: theme.textMuted,
  },
});
