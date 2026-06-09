import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import { formatMoney, formatRelativeDate } from '@/lib/format';
import type { PersonalActivityAmounts } from '@/lib/balances';
import type { ExpenseWithSplits, Profile } from '@/types/database';

type ExpenseRowProps = {
  expense: ExpenseWithSplits;
  payerName: string;
  personalAmounts?: PersonalActivityAmounts;
  onPress?: () => void;
};

export function PersonalAmounts({
  currency,
  amounts,
}: {
  currency: string;
  amounts: PersonalActivityAmounts;
}) {
  const { owe, lent, paid, received } = amounts;
  const hasAny =
    owe > 0.005 || lent > 0.005 || paid > 0.005 || received > 0.005;
  if (!hasAny) return null;

  return (
    <View style={styles.personalRow}>
      {owe > 0.005 && (
        <Text style={styles.owe}>You owe {formatMoney(owe, currency)}</Text>
      )}
      {lent > 0.005 && (
        <Text style={styles.lent}>You lent {formatMoney(lent, currency)}</Text>
      )}
      {paid > 0.005 && (
        <Text style={styles.paid}>You paid {formatMoney(paid, currency)}</Text>
      )}
      {received > 0.005 && (
        <Text style={styles.received}>You received {formatMoney(received, currency)}</Text>
      )}
    </View>
  );
}

export function ExpenseRow({ expense, payerName, personalAmounts, onPress }: ExpenseRowProps) {
  const currency = expense.currency || 'USD';
  const splitCount = expense.expense_splits?.length ?? 0;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.card,
        onPress && pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.description}>
          {expense.description || 'Expense'}
        </Text>
        <Text style={styles.amount}>{formatMoney(Number(expense.amount), currency)}</Text>
      </View>
      <Text style={styles.meta}>
        {payerName} paid · split {splitCount} way{splitCount === 1 ? '' : 's'} ·{' '}
        {formatRelativeDate(expense.created_at)}
      </Text>
      {personalAmounts ? (
        <PersonalAmounts currency={currency} amounts={personalAmounts} />
      ) : null}
    </Pressable>
  );
}

export function memberName(
  members: { user_id: string; profiles?: Profile | null }[],
  userId: string
): string {
  const member = members.find((m) => m.user_id === userId);
  return member?.profiles?.display_name ?? 'Unknown';
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cardPressed: {
    opacity: 0.85,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  description: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.primary,
  },
  meta: {
    marginTop: 6,
    fontSize: 13,
    color: theme.textMuted,
  },
  personalRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  owe: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.danger,
  },
  lent: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.success,
  },
  paid: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.danger,
  },
  received: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.success,
  },
});
