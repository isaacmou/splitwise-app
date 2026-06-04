import { evaluateAmountExpression } from '@/lib/amount-expression';

export type SplitMode = 'equal' | 'exact';

export type ExpenseShareCents = { userId: string; shareCents: number };

/**
 * Equal split in cents. Remainder cents go to the payer (documented rule).
 */
export function equalSplitCents(
  totalCents: number,
  memberIds: string[],
  payerId: string
): { userId: string; shareCents: number }[] {
  if (memberIds.length === 0) {
    throw new Error('At least one member required for split');
  }
  if (totalCents <= 0) {
    throw new Error('Amount must be positive');
  }

  const base = Math.floor(totalCents / memberIds.length);
  const remainder = totalCents - base * memberIds.length;
  const payerIndex = memberIds.indexOf(payerId);
  const remainderIndex = payerIndex >= 0 ? payerIndex : 0;

  return memberIds.map((userId, index) => ({
    userId,
    shareCents: base + (index === remainderIndex ? remainder : 0),
  }));
}

export function equalShareAmountStrings(
  totalCents: number,
  memberIds: string[],
  payerId: string
): Record<string, string> {
  return Object.fromEntries(
    equalSplitCents(totalCents, memberIds, payerId).map((s) => [
      s.userId,
      String(centsToAmount(s.shareCents)),
    ])
  );
}

export function isEqualSplit(
  totalCents: number,
  memberIds: string[],
  payerId: string,
  shares: { user_id: string; share_amount: number }[]
): boolean {
  if (memberIds.length === 0 || memberIds.length !== shares.length) return false;
  const expected = equalSplitCents(totalCents, memberIds, payerId);
  return expected.every((e) => {
    const actual = shares.find((s) => s.user_id === e.userId);
    return actual && Math.round(Number(actual.share_amount) * 100) === e.shareCents;
  });
}

export function sumShareAmountsCents(
  memberIds: string[],
  shareAmounts: Record<string, string>
): number {
  return memberIds.reduce((sum, userId) => {
    const cents = parseAmountToCents(shareAmounts[userId] ?? '');
    return sum + (cents ?? 0);
  }, 0);
}

export function resolveExpenseShares(
  totalCents: number,
  memberIds: string[],
  payerId: string,
  mode: SplitMode,
  shareAmounts: Record<string, string>
): { shares: ExpenseShareCents[] } | { error: string } {
  if (memberIds.length === 0) {
    return { error: 'Choose at least one person to split with.' };
  }
  if (totalCents <= 0) {
    return { error: 'Amount must be positive.' };
  }

  if (mode === 'equal') {
    return { shares: equalSplitCents(totalCents, memberIds, payerId) };
  }

  const shares: ExpenseShareCents[] = [];
  for (const userId of memberIds) {
    const raw = shareAmounts[userId]?.trim() ?? '';
    if (!raw) {
      return { error: 'Enter an amount for each selected person.' };
    }
    const shareCents = parseAmountToCents(raw);
    if (shareCents === null || shareCents < 0) {
      return { error: 'Each share must be a positive amount.' };
    }
    shares.push({ userId, shareCents });
  }

  const allocated = shares.reduce((sum, s) => sum + s.shareCents, 0);
  if (allocated !== totalCents) {
    const diff = centsToAmount(Math.abs(totalCents - allocated));
    const direction = allocated > totalCents ? 'over' : 'short by';
    return {
      error: `Shares ${direction} ${formatMoney(diff)} compared to the expense total.`,
    };
  }

  return { shares };
}

export function parseAmountToCents(amountStr: string): number | null {
  const value = evaluateAmountExpression(amountStr);
  if (value === null) return null;
  return Math.round(value * 100);
}

export function centsToAmount(cents: number): number {
  return cents / 100;
}

export function formatMoney(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}
