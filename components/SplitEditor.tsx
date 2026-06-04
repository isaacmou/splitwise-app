import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MemberPicker } from '@/components/MemberPicker';
import { AmountInput } from '@/components/ui/AmountInput';
import { theme } from '@/constants/theme';
import {
  centsToAmount,
  formatMoney,
  parseAmountToCents,
  sumShareAmountsCents,
  type SplitMode,
} from '@/lib/splits';
import type { TripMember } from '@/types/database';

type SplitEditorProps = {
  currency: string;
  totalAmountStr: string;
  members: TripMember[];
  splitWith: string[];
  onToggleSplit: (userId: string) => void;
  splitMode: SplitMode;
  onSplitModeChange: (mode: SplitMode) => void;
  shareAmounts: Record<string, string>;
  onShareAmountChange: (userId: string, value: string) => void;
};

export function SplitEditor({
  currency,
  totalAmountStr,
  members,
  splitWith,
  onToggleSplit,
  splitMode,
  onSplitModeChange,
  shareAmounts,
  onShareAmountChange,
}: SplitEditorProps) {
  const allocation = useMemo(() => {
    if (splitMode !== 'exact') return null;
    const totalCents = parseAmountToCents(totalAmountStr);
    if (totalCents === null || splitWith.length === 0) return null;
    const allocatedCents = sumShareAmountsCents(splitWith, shareAmounts);
    return { totalCents, allocatedCents, remainingCents: totalCents - allocatedCents };
  }, [splitMode, totalAmountStr, splitWith, shareAmounts]);

  const selectedMembers = members.filter((m) => splitWith.includes(m.user_id));

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Split</Text>
      <View style={styles.modeRow}>
        <ModeButton
          title="Equally"
          selected={splitMode === 'equal'}
          onPress={() => onSplitModeChange('equal')}
        />
        <ModeButton
          title="Exact amounts"
          selected={splitMode === 'exact'}
          onPress={() => onSplitModeChange('exact')}
        />
      </View>

      <MemberPicker members={members} selectedIds={splitWith} onToggle={onToggleSplit} />

      {splitMode === 'exact' && splitWith.length > 0 ? (
        <View style={styles.exactWrap}>
          <Text style={styles.exactHint}>Enter what each person owes (must add up to the total).</Text>
          {selectedMembers.map((member) => {
            const name = member.profiles?.display_name ?? 'Member';
            return (
              <AmountInput
                key={member.user_id}
                label={`${name} (${currency})`}
                value={shareAmounts[member.user_id] ?? ''}
                onChangeText={(value) => onShareAmountChange(member.user_id, value)}
                placeholder="0.00"
              />
            );
          })}
          {allocation ? (
            <Text
              style={[
                styles.allocation,
                allocation.remainingCents !== 0 && styles.allocationWarn,
              ]}
            >
              {allocation.remainingCents === 0
                ? `Allocated ${formatMoney(centsToAmount(allocation.totalCents), currency)}`
                : allocation.remainingCents > 0
                  ? `${formatMoney(centsToAmount(allocation.remainingCents), currency)} left to allocate`
                  : `${formatMoney(centsToAmount(-allocation.remainingCents), currency)} over total`}
            </Text>
          ) : null}
        </View>
      ) : (
        <Text style={styles.hint}>
          {splitMode === 'equal'
            ? 'Split equally among selected members.'
            : 'Select members, then enter each person’s share.'}
        </Text>
      )}
    </View>
  );
}

function ModeButton({
  title,
  selected,
  onPress,
}: {
  title: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.modeButton, selected && styles.modeButtonSelected]}
    >
      <Text style={[styles.modeButtonText, selected && styles.modeButtonTextSelected]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.text,
    marginBottom: 8,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surface,
    alignItems: 'center',
  },
  modeButtonSelected: {
    borderColor: theme.primary,
    backgroundColor: '#f0fdfa',
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.textMuted,
  },
  modeButtonTextSelected: {
    color: theme.primaryDark,
    fontWeight: '600',
  },
  exactWrap: {
    marginTop: 4,
  },
  exactHint: {
    fontSize: 13,
    color: theme.textMuted,
    marginBottom: 8,
  },
  allocation: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.success,
    marginTop: -8,
    marginBottom: 16,
  },
  allocationWarn: {
    color: theme.warning,
  },
  hint: {
    fontSize: 13,
    color: theme.textMuted,
    marginBottom: 16,
    marginTop: -8,
  },
});
