import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import { formatMoney } from '@/lib/format';

type BalanceEntry = {
  currency: string;
  amount: number;
};

type BalanceCardProps = {
  title: string;
  amount?: number;
  currency?: string;
  entries?: BalanceEntry[];
  positive?: boolean;
};

function balanceColor(amount: number) {
  const isZero = Math.abs(amount) < 0.01;
  if (isZero) return theme.textMuted;
  return amount > 0 ? theme.success : theme.danger;
}

function balanceHint(amount: number) {
  const isZero = Math.abs(amount) < 0.01;
  if (isZero) return null;
  return amount > 0 ? 'others owe you' : 'you owe others';
}

export function BalanceCard({ title, amount = 0, currency = 'USD', entries, positive }: BalanceCardProps) {
  const lines = entries ?? [{ currency, amount }];
  const allSettled = lines.every((line) => Math.abs(line.amount) < 0.01);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {allSettled ? (
        <Text style={[styles.amount, { color: '#fff' }]}>Settled up</Text>
      ) : (
        lines
          .filter((line) => Math.abs(line.amount) >= 0.01)
          .map((line) => {
            const hint = balanceHint(line.amount);
            const color =
              entries || positive === undefined
                ? balanceColor(line.amount)
                : positive
                  ? theme.success
                  : theme.danger;

            return (
              <View key={line.currency} style={styles.line}>
                <Text style={[styles.amount, { color }]}>
                  {line.amount > 0 ? '+' : '-'}
                  {formatMoney(Math.abs(line.amount), line.currency)}
                </Text>
                {hint ? <Text style={styles.hint}>{hint}</Text> : null}
              </View>
            );
          })
      )}
    </View>
  );
}

type SettlementRowProps = {
  fromName: string;
  toName: string;
  amount: number;
  currency: string;
  onPress?: () => void;
  actionHint?: string;
};

export function SettlementRow({
  fromName,
  toName,
  amount,
  currency,
  onPress,
  actionHint,
}: SettlementRowProps) {
  const content = (
    <>
      <Text style={styles.settlementText}>
        <Text style={styles.bold}>{fromName}</Text> owes{' '}
        <Text style={styles.bold}>{toName}</Text>{' '}
        <Text style={styles.settlementAmount}>{formatMoney(amount, currency)}</Text>
      </Text>
      {actionHint ? <Text style={styles.actionHint}>{actionHint}</Text> : null}
    </>
  );

  if (!onPress) {
    return <View style={styles.settlement}>{content}</View>;
  }

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.settlement, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.primary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  title: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    marginBottom: 4,
  },
  line: {
    marginTop: 4,
  },
  amount: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
  },
  hint: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
    marginTop: 2,
  },
  settlement: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.border,
  },
  settlementText: {
    fontSize: 15,
    color: theme.text,
    lineHeight: 22,
  },
  bold: {
    fontWeight: '600',
  },
  settlementAmount: {
    fontWeight: '700',
    color: theme.primary,
  },
  actionHint: {
    fontSize: 13,
    color: theme.primary,
    marginTop: 6,
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.85,
  },
});
