import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import { formatMoney } from '@/lib/format';

type BalanceCardProps = {
  title: string;
  amount: number;
  currency: string;
  positive?: boolean;
};

export function BalanceCard({ title, amount, currency, positive }: BalanceCardProps) {
  const isZero = Math.abs(amount) < 0.01;
  const color = isZero ? theme.textMuted : positive ? theme.success : theme.danger;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={[styles.amount, { color }]}>
        {isZero ? 'Settled up' : formatMoney(Math.abs(amount), currency)}
      </Text>
      {!isZero && (
        <Text style={styles.hint}>
          {positive ? 'others owe you' : 'you owe others'}
        </Text>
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
  amount: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
  },
  hint: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
    marginTop: 4,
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
