import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import { formatMoney, formatRelativeDate } from '@/lib/format';
import type { ExpenseWithSplits, Profile } from '@/types/database';

type ExpenseRowProps = {
  expense: ExpenseWithSplits;
  payerName: string;
  onPress?: () => void;
};

export function ExpenseRow({ expense, payerName, onPress }: ExpenseRowProps) {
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
});
