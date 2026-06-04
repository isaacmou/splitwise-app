export type Settlement = {
  from: string;
  to: string;
  amount: number;
};

export function computeNetBalances(
  memberIds: string[],
  expenses: { paid_by: string; amount: number }[],
  splits: { user_id: string; share_amount: number }[],
  payments: { from_user_id: string; to_user_id: string; amount: number }[] = []
): Record<string, number> {
  const balances: Record<string, number> = {};
  for (const id of memberIds) {
    balances[id] = 0;
  }

  for (const expense of expenses) {
    if (balances[expense.paid_by] !== undefined) {
      balances[expense.paid_by] += Number(expense.amount);
    }
  }

  for (const split of splits) {
    if (balances[split.user_id] !== undefined) {
      balances[split.user_id] -= Number(split.share_amount);
    }
  }

  for (const payment of payments) {
    const amount = Number(payment.amount);
    if (balances[payment.from_user_id] !== undefined) {
      balances[payment.from_user_id] += amount;
    }
    if (balances[payment.to_user_id] !== undefined) {
      balances[payment.to_user_id] -= amount;
    }
  }

  return balances;
}

/** Positive balance = others owe this person. */
export function simplifyDebts(balances: Record<string, number>): Settlement[] {
  type Node = { id: string; amount: number };
  const creditors: Node[] = [];
  const debtors: Node[] = [];

  for (const [id, raw] of Object.entries(balances)) {
    const amount = Math.round(Number(raw) * 100) / 100;
    if (amount > 0.005) creditors.push({ id, amount });
    else if (amount < -0.005) debtors.push({ id, amount: -amount });
  }

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const settlements: Settlement[] = [];
  let i = 0;
  let j = 0;

  while (i < creditors.length && j < debtors.length) {
    const pay = Math.min(creditors[i].amount, debtors[j].amount);
    if (pay > 0.005) {
      settlements.push({
        from: debtors[j].id,
        to: creditors[i].id,
        amount: Math.round(pay * 100) / 100,
      });
    }
    creditors[i].amount -= pay;
    debtors[j].amount -= pay;
    if (creditors[i].amount < 0.005) i++;
    if (debtors[j].amount < 0.005) j++;
  }

  return settlements;
}
