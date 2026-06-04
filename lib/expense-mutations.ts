import { deleteReceipt } from '@/lib/receipts';
import { supabase } from '@/lib/supabase';
import { centsToAmount, type ExpenseShareCents } from '@/lib/splits';

export async function replaceExpenseSplits(
  expenseId: string,
  shares: ExpenseShareCents[]
) {
  const { error: deleteError } = await supabase
    .from('expense_splits')
    .delete()
    .eq('expense_id', expenseId);

  if (deleteError) return { error: deleteError };

  const { error: insertError } = await supabase.from('expense_splits').insert(
    shares.map((s) => ({
      expense_id: expenseId,
      user_id: s.userId,
      share_amount: centsToAmount(s.shareCents),
    }))
  );

  return { error: insertError };
}

export async function deleteExpense(expenseId: string) {
  const { data: expense } = await supabase
    .from('expenses')
    .select('receipt_path')
    .eq('id', expenseId)
    .maybeSingle();

  if (expense?.receipt_path) {
    await deleteReceipt(expense.receipt_path);
  }

  const { error } = await supabase.rpc('delete_expense', {
    p_expense_id: expenseId,
  });

  return { error };
}
