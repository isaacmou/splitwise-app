import { PayerPicker } from '@/components/MemberPicker';
import { ReceiptPicker } from '@/components/ReceiptPicker';
import { SplitEditor } from '@/components/SplitEditor';
import { AmountInput } from '@/components/ui/AmountInput';
import { Input } from '@/components/ui/Input';
import type { SplitMode } from '@/lib/splits';
import type { TripMember } from '@/types/database';

type ExpenseFormFieldsProps = {
  currency: string;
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
