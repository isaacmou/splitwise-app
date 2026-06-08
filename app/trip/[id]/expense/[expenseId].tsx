import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';

import { memberName } from '@/components/ExpenseRow';
import { ReceiptImageViewer } from '@/components/ReceiptImageViewer';
import { Button } from '@/components/ui/Button';
import { LoadingScreen, Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { useReceiptUrl } from '@/hooks/useReceiptUrl';
import { useExpense, useTrip } from '@/hooks/useTrip';
import { confirmAction } from '@/lib/confirm';
import { deleteExpense } from '@/lib/expense-mutations';
import { formatMoney, formatRelativeDate } from '@/lib/format';

export default function ExpenseDetailScreen() {
  const { id, expenseId } = useLocalSearchParams<{ id: string; expenseId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const tripQuery = useTrip(id);
  const expenseQuery = useExpense(id, expenseId);

  const trip = tripQuery.data;
  const expense = expenseQuery.expense;
  const members = trip?.trip_members ?? [];
  const receiptUrlQuery = useReceiptUrl(expense?.receipt_path);

  const handleDelete = async () => {
    const tripId = Array.isArray(id) ? id[0] : id;
    const expId = Array.isArray(expenseId) ? expenseId[0] : expenseId;
    if (!tripId || !expId) return;

    const confirmed = await confirmAction(
      'Delete expense',
      'Are you sure you want to delete this expense? This cannot be undone.'
    );
    if (!confirmed) return;

    const { error } = await deleteExpense(expId);
    if (error) {
      Alert.alert('Error', error.message);
      return;
    }

    queryClient.invalidateQueries({ queryKey: ['expenses', tripId] });
    queryClient.invalidateQueries({ queryKey: ['trip', tripId] });
    router.back();
  };

  if (tripQuery.isLoading || expenseQuery.isLoading) return <LoadingScreen />;

  if (!trip || !expense) {
    return (
      <Screen>
        <Text style={styles.error}>Expense not found</Text>
      </Screen>
    );
  }

  const splits = expense.expense_splits ?? [];
  const currency = expense.currency || trip.currency;

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.description}>{expense.description || 'Expense'}</Text>
        <Text style={styles.amount}>{formatMoney(Number(expense.amount), currency)}</Text>
      </View>

      {expense.receipt_path ? (
        <View style={styles.receiptSection}>
          <Text style={styles.section}>Receipt</Text>
          {receiptUrlQuery.isLoading ? (
            <View style={styles.receiptLoading}>
              <ActivityIndicator color={theme.primary} />
            </View>
          ) : receiptUrlQuery.data ? (
            <ReceiptImageViewer uri={receiptUrlQuery.data} />
          ) : (
            <Text style={styles.receiptError}>Could not load receipt image</Text>
          )}
        </View>
      ) : null}

      <View style={styles.card}>
        <DetailRow label="Paid by" value={memberName(members, expense.paid_by)} />
        <DetailRow label="Date" value={formatRelativeDate(expense.created_at)} />
        <DetailRow
          label="Split"
          value={`${splits.length} way${splits.length === 1 ? '' : 's'}`}
        />
      </View>

      <Text style={styles.section}>Split breakdown</Text>
      {splits.map((split) => (
        <View key={split.id} style={styles.splitRow}>
          <Text style={styles.splitName}>
            {split.profiles?.display_name ?? memberName(members, split.user_id)}
          </Text>
          <Text style={styles.splitAmount}>
            {formatMoney(Number(split.share_amount), currency)}
          </Text>
        </View>
      ))}

      <Button
        title="Edit expense"
        onPress={() => router.push(`/trip/${id}/expense/${expenseId}/edit`)}
        style={styles.btn}
      />
      <Button title="Delete expense" variant="danger" onPress={handleDelete} />
    </Screen>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.border,
  },
  description: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 8,
  },
  amount: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.primary,
  },
  card: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    color: theme.textMuted,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.text,
  },
  section: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 10,
  },
  receiptSection: {
    marginBottom: 20,
  },
  receiptLoading: {
    height: 220,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptError: {
    fontSize: 14,
    color: theme.textMuted,
  },
  splitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  splitName: {
    fontSize: 15,
    color: theme.text,
  },
  splitAmount: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.text,
  },
  btn: {
    marginTop: 24,
    marginBottom: 10,
  },
  error: {
    color: theme.danger,
  },
});
