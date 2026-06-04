import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import type { TripMember } from '@/types/database';

type MemberPickerProps = {
  members: TripMember[];
  selectedIds: string[];
  onToggle: (userId: string) => void;
  label?: string;
};

export function MemberPicker({
  members,
  selectedIds,
  onToggle,
  label = 'Split with',
}: MemberPickerProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      {members.map((member) => {
        const selected = selectedIds.includes(member.user_id);
        const name = member.profiles?.display_name ?? 'Member';
        return (
          <Pressable
            key={member.user_id}
            onPress={() => onToggle(member.user_id)}
            style={[styles.row, selected && styles.rowSelected]}
          >
            <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
              {selected ? <Text style={styles.check}>✓</Text> : null}
            </View>
            <Text style={styles.name}>{name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type PayerPickerProps = {
  members: TripMember[];
  selectedId: string;
  onSelect: (userId: string) => void;
  label?: string;
};

export function PayerPicker({
  members,
  selectedId,
  onSelect,
  label = 'Paid by',
}: PayerPickerProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      {members.map((member) => {
        const selected = member.user_id === selectedId;
        const name = member.profiles?.display_name ?? 'Member';
        return (
          <Pressable
            key={member.user_id}
            onPress={() => onSelect(member.user_id)}
            style={[styles.row, selected && styles.rowSelected]}
          >
            <View style={[styles.radio, selected && styles.radioSelected]} />
            <Text style={styles.name}>{name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.text,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.border,
  },
  rowSelected: {
    borderColor: theme.primary,
    backgroundColor: '#f0fdfa',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: theme.border,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  check: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.border,
    marginRight: 12,
  },
  radioSelected: {
    borderColor: theme.primary,
    backgroundColor: theme.primary,
  },
  name: {
    fontSize: 16,
    color: theme.text,
  },
});
