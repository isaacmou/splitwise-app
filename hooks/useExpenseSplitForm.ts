import { useCallback, useState } from 'react';

import {
  equalShareAmountStrings,
  isEqualSplit,
  parseAmountToCents,
  type SplitMode,
} from '@/lib/splits';
import type { ExpenseWithSplits } from '@/types/database';

export function useExpenseSplitForm(amountStr: string, paidBy: string) {
  const [splitWith, setSplitWith] = useState<string[]>([]);
  const [splitMode, setSplitMode] = useState<SplitMode>('equal');
  const [shareAmounts, setShareAmounts] = useState<Record<string, string>>({});

  const toggleSplit = useCallback((userId: string) => {
    setSplitWith((prev) => {
      if (prev.includes(userId)) {
        setShareAmounts((amounts) => {
          const next = { ...amounts };
          delete next[userId];
          return next;
        });
        return prev.filter((x) => x !== userId);
      }
      return [...prev, userId];
    });
  }, []);

  const changeSplitMode = useCallback(
    (mode: SplitMode) => {
      if (mode === 'exact' && splitMode === 'equal') {
        const cents = parseAmountToCents(amountStr);
        if (cents && splitWith.length) {
          setShareAmounts(equalShareAmountStrings(cents, splitWith, paidBy));
        }
      }
      setSplitMode(mode);
    },
    [amountStr, paidBy, splitMode, splitWith]
  );

  const updateShareAmount = useCallback((userId: string, value: string) => {
    setShareAmounts((prev) => ({ ...prev, [userId]: value }));
  }, []);

  const loadFromExpense = useCallback((expense: ExpenseWithSplits) => {
    const splits = expense.expense_splits ?? [];
    const userIds = splits.map((s) => s.user_id);
    const totalCents = Math.round(Number(expense.amount) * 100);

    setSplitWith(userIds);

    if (
      isEqualSplit(totalCents, userIds, expense.paid_by, splits.map((s) => ({
        user_id: s.user_id,
        share_amount: Number(s.share_amount),
      })))
    ) {
      setSplitMode('equal');
      setShareAmounts({});
    } else {
      setSplitMode('exact');
      setShareAmounts(
        Object.fromEntries(
          splits.map((s) => [s.user_id, String(Number(s.share_amount))])
        )
      );
    }
  }, []);

  return {
    splitWith,
    setSplitWith,
    splitMode,
    shareAmounts,
    toggleSplit,
    changeSplitMode,
    updateShareAmount,
    loadFromExpense,
  };
}
