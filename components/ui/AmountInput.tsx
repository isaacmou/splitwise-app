import { useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Input } from '@/components/ui/Input';
import { theme } from '@/constants/theme';
import {
  evaluateAmountExpression,
  formatEvaluatedAmount,
  sanitizeAmountInput,
} from '@/lib/amount-expression';

type AmountInputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
};

export function AmountInput({
  label,
  value,
  onChangeText,
  placeholder = '50+12.5 or 100/2',
}: AmountInputProps) {
  const preview = useMemo(() => {
    const trimmed = value.trim();
    if (!trimmed || !/[+\-*/()]/.test(trimmed)) return null;
    const result = evaluateAmountExpression(trimmed);
    if (result === null) return null;
    return formatEvaluatedAmount(result);
  }, [value]);

  const handleBlur = () => {
    const result = evaluateAmountExpression(value);
    if (result !== null) onChangeText(formatEvaluatedAmount(result));
  };

  return (
    <>
      <Input
        label={label}
        value={value}
        onChangeText={(text) => onChangeText(sanitizeAmountInput(text))}
        onBlur={handleBlur}
        keyboardType="numbers-and-punctuation"
        placeholder={placeholder}
        autoCorrect={false}
        autoCapitalize="none"
      />
      {preview ? <Text style={styles.preview}>= {preview}</Text> : null}
    </>
  );
}

const styles = StyleSheet.create({
  preview: {
    fontSize: 14,
    color: theme.textMuted,
    marginTop: -12,
    marginBottom: 16,
    fontVariant: ['tabular-nums'],
  },
});
