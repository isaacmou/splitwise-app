import { useMemo } from 'react';

import { computeNetBalances, simplifyDebts, type Settlement } from '@/lib/balances';
import type { ExpenseWithSplits, Payment, TripMember } from '@/types/database';

export function useBalances(
  members: TripMember[],
  expenses: ExpenseWithSplits[] | undefined,
  payments: Payment[] | undefined = []
) {
  return useMemo(() => {
    const memberIds = members.map((m) => m.user_id);
    const flatSplits = (expenses ?? []).flatMap((e) =>
      (e.expense_splits ?? []).map((s) => ({
        user_id: s.user_id,
        share_amount: Number(s.share_amount),
      }))
    );

    const balances = computeNetBalances(
      memberIds,
      (expenses ?? []).map((e) => ({
        paid_by: e.paid_by,
        amount: Number(e.amount),
      })),
      flatSplits,
      (payments ?? []).map((p) => ({
        from_user_id: p.from_user_id,
        to_user_id: p.to_user_id,
        amount: Number(p.amount),
      }))
    );

    const settlements: Settlement[] = simplifyDebts(balances);

    return { balances, settlements };
  }, [members, expenses, payments]);
}
