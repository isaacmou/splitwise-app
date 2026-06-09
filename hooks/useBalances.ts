import { useMemo } from 'react';

import {
    computeBalancesByCurrency,
    computeDirectDebts,
    type Settlement,
} from '@/lib/balances';
import type { ExpenseWithSplits, Payment, TripMember } from '@/types/database';

export function useBalances(
  members: TripMember[],
  expenses: ExpenseWithSplits[] | undefined,
  payments: Payment[] | undefined = [],
  defaultCurrency = 'USD'
) {
  return useMemo(() => {
    const memberIds = members.map((m) => m.user_id);
    const expenseRows = (expenses ?? []).map((e) => ({
      paid_by: e.paid_by,
      amount: Number(e.amount),
      currency: e.currency || defaultCurrency,
    }));
    const splitRows = (expenses ?? []).flatMap((e) =>
      (e.expense_splits ?? []).map((s) => ({
        user_id: s.user_id,
        share_amount: Number(s.share_amount),
        currency: e.currency || defaultCurrency,
      }))
    );
    const paymentRows = (payments ?? []).map((p) => ({
      from_user_id: p.from_user_id,
      to_user_id: p.to_user_id,
      amount: Number(p.amount),
      currency: p.currency || defaultCurrency,
    }));

    const balancesByCurrency = computeBalancesByCurrency(
      memberIds,
      expenseRows,
      splitRows,
      paymentRows,
      defaultCurrency
    );
    const currencies = Object.keys(balancesByCurrency).sort();

    const expenseDebtRows = (expenses ?? []).map((e) => ({
      paid_by: e.paid_by,
      currency: e.currency || defaultCurrency,
      expense_splits: (e.expense_splits ?? []).map((s) => ({
        user_id: s.user_id,
        share_amount: Number(s.share_amount),
      })),
    }));

    const settlementsByCurrency = Object.fromEntries(
      currencies.map((currency) => [
        currency,
        computeDirectDebts(
          expenseDebtRows.filter((e) => e.currency === currency),
          paymentRows.filter((p) => p.currency === currency),
          currency
        ),
      ])
    ) as Record<string, Settlement[]>;

    const settlements: Settlement[] = currencies.flatMap(
      (currency) => settlementsByCurrency[currency]
    );

    return { currencies, balancesByCurrency, settlementsByCurrency, settlements };
  }, [members, expenses, payments, defaultCurrency]);
}
