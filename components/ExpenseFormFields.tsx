import { StyleSheet, Text } from 'react-native';

import { PayerPicker } from '@/components/MemberPicker';
import { ReceiptPicker } from '@/components/ReceiptPicker';
import { SplitEditor } from '@/components/SplitEditor';
import { AmountInput } from '@/components/ui/AmountInput';
import { Input } from '@/components/ui/Input';
import { CURRENCIES, normalizeCurrencyCode } from '@/constants/currencies';
import { theme } from '@/constants/theme';
import type { SplitMode } from '@/lib/splits';
import type { TripMember } from '@/types/database';

type ExpenseFormFieldsProps = {
  currency: string;
  onCurrencyChange?: (value: string) => void;
  currencyEditable?: boolean;
  members: TripMember[];
  description: string;
  onDescriptionChange: (value: string) => void;
  amountStr: string;
  onAmountChange: (value: string) => void;
  paidBy: string;
  onPaidByChange: (id: string) => void;
  splitWith: string[];
  onToggleSplit: (userId: string) => void;
  splitMode: SplitMode;
  onSplitModeChange: (mode: SplitMode) => void;
  shareAmounts: Record<string, string>;
  onShareAmountChange: (userId: string, value: string) => void;
  receiptPath?: string | null;
  receiptLocalUri?: string | null;
  onReceiptPick?: (uri: string, mimeType: string) => void;
  onReceiptRemove?: () => void;
  receiptDisabled?: boolean;
};

export function ExpenseFormFields({
  currency,
  onCurrencyChange,
  currencyEditable = Boolean(onCurrencyChange),
  members,
  description,
  onDescriptionChange,
  amountStr,
  onAmountChange,
  paidBy,
  onPaidByChange,
  splitWith,
  onToggleSplit,
  splitMode,
  onSplitModeChange,
  shareAmounts,
  onShareAmountChange,
  receiptPath = null,
  receiptLocalUri = null,
  onReceiptPick,
  onReceiptRemove,
  receiptDisabled,
}: ExpenseFormFieldsProps) {
  return (
    <>
      <Input
        label="Description"
        value={description}
        onChangeText={onDescriptionChange}
        placeholder="Dinner, taxi, hotel…"
      />
      {currencyEditable && onCurrencyChange ? (
        <>
          <Input
            label="Currency (ISO code)"
            value={currency}
            onChangeText={(t) => onCurrencyChange(normalizeCurrencyCode(t))}
            placeholder="USD"
            autoCapitalize="characters"
          />
          <Text style={styles.hint}>
            Use the currency that was actually paid. Common: {CURRENCIES.join(', ')}
          </Text>
        </>
      ) : null}
      <AmountInput
        label={`Amount (${currency})`}
        value={amountStr}
        onChangeText={onAmountChange}
      />
      {onReceiptPick && onReceiptRemove ? (
        <ReceiptPicker
          receiptPath={receiptPath}
          localUri={receiptLocalUri}
          onPick={onReceiptPick}
          onRemove={onReceiptRemove}
          disabled={receiptDisabled}
        />
      ) : null}
      <PayerPicker members={members} selectedId={paidBy} onSelect={onPaidByChange} />
      <SplitEditor
        currency={currency}
        totalAmountStr={amountStr}
        members={members}
        splitWith={splitWith}
        onToggleSplit={onToggleSplit}
        splitMode={splitMode}
        onSplitModeChange={onSplitModeChange}
        shareAmounts={shareAmounts}
        onShareAmountChange={onShareAmountChange}
      />
    </>
  );
}

const styles = StyleSheet.create({
  hint: {
    marginTop: -8,
    marginBottom: 16,
    fontSize: 13,
    color: theme.textMuted,
  },
});
