import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { FlatList, Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { BalanceCard } from '@/components/BalanceCard';
import { ExpenseRow, memberName, PersonalAmounts } from '@/components/ExpenseRow';
import { Button } from '@/components/ui/Button';
import { EmptyState, LoadingScreen, Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useBalances } from '@/hooks/useBalances';
import { useExpenses, usePayments, useTrip } from '@/hooks/useTrip';
import { getUserExpenseAmounts, getUserPaymentAmounts } from '@/lib/balances';
import { formatMoney, formatRelativeDate } from '@/lib/format';
import type { ExpenseWithSplits, Payment } from '@/types/database';

type ActivityItem =
  | { kind: 'expense'; data: ExpenseWithSplits }
  | { kind: 'payment'; data: Payment };

export default function TripDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const tripQuery = useTrip(id);
  const expensesQuery = useExpenses(id);
  const paymentsQuery = usePayments(id);

  const trip = tripQuery.data;
  const members = trip?.trip_members ?? [];
  const expenses = expensesQuery.data ?? [];
  const payments = paymentsQuery.data ?? [];
  const { currencies, balancesByCurrency } = useBalances(
    members,
    expenses,
    payments,
    trip?.currency ?? 'USD'
  );

  const myBalanceEntries = user
    ? currencies.map((currency) => ({
        currency,
        amount: balancesByCurrency[currency][user.id] ?? 0,
      }))
    : [];

  const activity = useMemo<ActivityItem[]>(() => {
    const items: ActivityItem[] = [
      ...expenses.map((data) => ({ kind: 'expense' as const, data })),
      ...payments.map((data) => ({ kind: 'payment' as const, data })),
    ];
    return items.sort(
      (a, b) => new Date(b.data.created_at).getTime() - new Date(a.data.created_at).getTime()
    );
  }, [expenses, payments]);

  const shareInvite = useCallback(async () => {
    if (!trip) return;
    const link = `tripsplit://join/${trip.invite_code}`;
    await Share.share({
      message: `Join my trip "${trip.name}" on TripSplit!\nCode: ${trip.invite_code}\n${link}`,
    });
  }, [trip]);

  const refetch = () => {
    tripQuery.refetch();
    expensesQuery.refetch();
    paymentsQuery.refetch();
  };

  if (tripQuery.isLoading) return <LoadingScreen />;

  if (tripQuery.error || !trip) {
    return (
      <Screen>
        <Text style={styles.error}>{(tripQuery.error as Error)?.message ?? 'Trip not found'}</Text>
      </Screen>
    );
  }

  const listHeader = (
    <>
      <BalanceCard title="Your balance" entries={myBalanceEntries} />

      <View style={styles.inviteRow}>
        <View>
          <Text style={styles.inviteLabel}>Invite code</Text>
          <Text style={styles.inviteCode}>{trip.invite_code}</Text>
        </View>
        <Pressable onPress={shareInvite} style={styles.shareBtn}>
          <Text style={styles.shareText}>Share</Text>
        </Pressable>
      </View>

      <Text style={styles.section}>Members ({members.length})</Text>
      <View style={styles.memberList}>
        {members.map((m) => (
          <Text key={m.user_id} style={styles.member}>
            {m.profiles?.display_name ?? 'Member'}
            {m.role === 'owner' ? ' · owner' : ''}
          </Text>
        ))}
      </View>

      <View style={styles.actions}>
        <Button
          title="Add expense"
          onPress={() => router.push(`/trip/${id}/add-expense`)}
          style={styles.actionBtn}
        />
        <Button
          title="Settle up"
          variant="secondary"
          onPress={() => router.push(`/trip/${id}/settle-up`)}
          style={styles.actionBtn}
        />
      </View>

      <Button
        title="View balances"
        variant="secondary"
        onPress={() => router.push(`/trip/${id}/balances`)}
        style={styles.balancesBtn}
      />

      <Text style={styles.section}>Activity</Text>
    </>
  );

  const defaultCurrency = trip.currency ?? 'USD';

  return (
    <Screen style={styles.screen}>
      <FlatList
        data={activity}
        keyExtractor={(item) => `${item.kind}-${item.data.id}`}
        ListHeaderComponent={listHeader}
        refreshing={expensesQuery.isRefetching || paymentsQuery.isRefetching}
        onRefresh={refetch}
        ListEmptyComponent={
          <EmptyState
            title="No activity yet"
            subtitle="Add an expense or record a settlement to get started"
          />
        }
        renderItem={({ item }) => {
          if (item.kind === 'expense') {
            return (
              <ExpenseRow
                expense={item.data}
                payerName={memberName(members, item.data.paid_by)}
                personalAmounts={getUserExpenseAmounts(item.data, user?.id)}
                onPress={() => router.push(`/trip/${id}/expense/${item.data.id}`)}
              />
            );
          }

          const payment = item.data;
          const currency = payment.currency || defaultCurrency;
          const personalAmounts = getUserPaymentAmounts(payment, user?.id);
          return (
            <View style={styles.paymentRow}>
              <Text style={styles.paymentText}>
                <Text style={styles.bold}>{memberName(members, payment.from_user_id)}</Text> paid{' '}
                <Text style={styles.bold}>{memberName(members, payment.to_user_id)}</Text>{' '}
                <Text style={styles.paymentAmount}>
                  {formatMoney(Number(payment.amount), currency)}
                </Text>
              </Text>
              <Text style={styles.paymentMeta}>
                Settlement · {formatRelativeDate(payment.created_at)}
                {payment.note ? ` · ${payment.note}` : ''}
              </Text>
              <PersonalAmounts currency={currency} amounts={personalAmounts} />
            </View>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  inviteRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.surface,
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.border,
  },
  inviteLabel: { fontSize: 12, color: theme.textMuted },
  inviteCode: { fontSize: 20, fontWeight: '700', color: theme.text, letterSpacing: 2 },
  shareBtn: {
    backgroundColor: theme.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  shareText: { color: '#fff', fontWeight: '600' },
  section: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 8,
  },
  memberList: { marginBottom: 16 },
  member: { fontSize: 14, color: theme.textMuted, marginBottom: 4 },
  actions: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  actionBtn: { flex: 1 },
  balancesBtn: { marginBottom: 16 },
  paymentRow: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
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
    marginTop: 6,
  },
  error: { color: theme.danger },
});
