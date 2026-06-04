import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { memberName } from '@/components/ExpenseRow';
import { BalanceCard, SettlementRow } from '@/components/BalanceCard';
import { Button } from '@/components/ui/Button';
import { EmptyState, LoadingScreen, Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useBalances } from '@/hooks/useBalances';
import { useExpenses, usePayments, useTrip } from '@/hooks/useTrip';
import { formatMoney, formatRelativeDate } from '@/lib/format';

export default function BalancesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const tripQuery = useTrip(id);
  const expensesQuery = useExpenses(id);
  const paymentsQuery = usePayments(id);

  const trip = tripQuery.data;
  const members = trip?.trip_members ?? [];
  const { balances, settlements } = useBalances(
    members,
    expensesQuery.data,
    paymentsQuery.data
  );

  const openSettleUp = (from?: string, to?: string, amount?: number) => {
    router.push({
      pathname: `/trip/${id}/settle-up`,
      params: {
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
        ...(amount !== undefined ? { amount: String(amount) } : {}),
      },
    });
  };

  if (tripQuery.isLoading || expensesQuery.isLoading || paymentsQuery.isLoading) {
    return <LoadingScreen />;
  }

  if (!trip) {
    return (
      <Screen>
        <Text style={styles.error}>Trip not found</Text>
      </Screen>
    );
  }

  const myBalance = user ? balances[user.id] ?? 0 : 0;
  const payments = paymentsQuery.data ?? [];

  return (
    <Screen scroll>
      <BalanceCard
        title="Your balance"
        amount={myBalance}
        currency={trip.currency}
        positive={myBalance > 0}
      />

      <Button
        title="Record payment"
        onPress={() => openSettleUp()}
        style={styles.recordBtn}
      />

      <Text style={styles.section}>Everyone</Text>
      {members.map((m) => {
        const bal = balances[m.user_id] ?? 0;
        const name = m.profiles?.display_name ?? 'Member';
        const isMe = m.user_id === user?.id;
        return (
          <View key={m.user_id} style={styles.row}>
            <Text style={styles.name}>
              {name}
              {isMe ? ' (you)' : ''}
            </Text>
            <Text
              style={[
                styles.bal,
                bal > 0.01 && styles.positive,
                bal < -0.01 && styles.negative,
              ]}
            >
              {Math.abs(bal) < 0.01
                ? 'settled'
                : bal > 0
                  ? `+${formatMoney(bal, trip.currency)}`
                  : `-${formatMoney(Math.abs(bal), trip.currency)}`}
            </Text>
          </View>
        );
      })}

      <Text style={[styles.section, styles.settleTitle]}>Settle up</Text>
      {settlements.length === 0 ? (
        <EmptyState title="All settled" subtitle="No payments needed between members" />
      ) : (
        settlements.map((s, i) => (
          <SettlementRow
            key={`${s.from}-${s.to}-${i}`}
            fromName={memberName(members, s.from)}
            toName={memberName(members, s.to)}
            amount={s.amount}
            currency={trip.currency}
            onPress={() => openSettleUp(s.from, s.to, s.amount)}
            actionHint="Tap to record this payment"
          />
        ))
      )}

      {payments.length > 0 && (
        <>
          <Text style={[styles.section, styles.settleTitle]}>Payment history</Text>
          {payments.map((p) => (
            <View key={p.id} style={styles.paymentRow}>
              <Text style={styles.paymentText}>
                <Text style={styles.bold}>{memberName(members, p.from_user_id)}</Text> paid{' '}
                <Text style={styles.bold}>{memberName(members, p.to_user_id)}</Text>{' '}
                <Text style={styles.paymentAmount}>
                  {formatMoney(Number(p.amount), trip.currency)}
                </Text>
              </Text>
              <Text style={styles.paymentMeta}>
                {formatRelativeDate(p.created_at)}
                {p.note ? ` · ${p.note}` : ''}
              </Text>
            </View>
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 12,
    marginTop: 8,
  },
  settleTitle: { marginTop: 24 },
  recordBtn: { marginBottom: 8 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: theme.surface,
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.border,
  },
  name: { fontSize: 15, color: theme.text },
  bal: { fontSize: 15, fontWeight: '600', color: theme.textMuted },
  positive: { color: theme.success },
  negative: { color: theme.danger },
  paymentRow: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.border,
  },
  paymentText: {
    fontSize: 15,
    color: theme.text,
    lineHeight: 22,
  },
  bold: { fontWeight: '600' },
  paymentAmount: { fontWeight: '700', color: theme.primary },
  paymentMeta: {
    fontSize: 13,
    color: theme.textMuted,
    marginTop: 4,
  },
  error: { color: theme.danger },
});
