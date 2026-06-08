import { Image } from 'expo-image';
import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { theme } from '@/constants/theme';
import { useReceiptUrl } from '@/hooks/useReceiptUrl';
import { pickReceiptImage, type ReceiptImageSource } from '@/lib/receipts';

type ReceiptPickerProps = {
  receiptPath: string | null;
  localUri: string | null;
  onPick: (uri: string, mimeType: string) => void;
  onRemove: () => void;
  disabled?: boolean;
};

export function ReceiptPicker({
  receiptPath,
  localUri,
  onPick,
  onRemove,
  disabled,
}: ReceiptPickerProps) {
  const signedUrlQuery = useReceiptUrl(localUri ? null : receiptPath);
  const [picking, setPicking] = useState(false);
  const [sourceMenuOpen, setSourceMenuOpen] = useState(false);

  const previewUri = localUri ?? signedUrlQuery.data ?? null;
  const showPreview = !!previewUri;
  const loadingExisting = !localUri && !!receiptPath && signedUrlQuery.isLoading;

  const runPick = async (source: ReceiptImageSource) => {
    setPicking(true);
    const picked = await pickReceiptImage(source);
    setPicking(false);
    if (picked) onPick(picked.uri, picked.mimeType);
  };

  const handlePick = () => {
    if (disabled || picking) return;
    setSourceMenuOpen(true);
  };

  const handleSourceChoice = (source: ReceiptImageSource) => {
    setSourceMenuOpen(false);
    void runPick(source);
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Receipt (optional)</Text>

      {loadingExisting ? (
        <View style={styles.placeholder}>
          <ActivityIndicator color={theme.primary} />
        </View>
      ) : showPreview ? (
        <View style={styles.previewWrap}>
          <Image source={{ uri: previewUri }} style={styles.preview} contentFit="contain" />
          <View style={styles.previewActions}>
            <Pressable
              onPress={handlePick}
              disabled={disabled || picking}
              style={({ pressed }) => [styles.linkBtn, pressed && styles.pressed]}
            >
              <Text style={styles.linkText}>{picking ? 'Opening…' : 'Change photo'}</Text>
            </Pressable>
            <Pressable
              onPress={onRemove}
              disabled={disabled}
              style={({ pressed }) => [styles.linkBtn, pressed && styles.pressed]}
            >
              <Text style={styles.removeText}>Remove</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          onPress={handlePick}
          disabled={disabled || picking}
          style={({ pressed }) => [
            styles.placeholder,
            pressed && styles.pressed,
            (disabled || picking) && styles.disabled,
          ]}
        >
          <Text style={styles.placeholderTitle}>
            {picking ? 'Opening…' : 'Add receipt photo'}
          </Text>
          <Text style={styles.placeholderHint}>Tap to take a photo or choose from library</Text>
        </Pressable>
      )}

      <Modal
        visible={sourceMenuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSourceMenuOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setSourceMenuOpen(false)}>
          <Pressable style={styles.dialog} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.dialogTitle}>Add receipt</Text>
            <Text style={styles.dialogMessage}>Choose how to add your receipt</Text>
            <Pressable
              style={({ pressed }) => [styles.choiceBtn, pressed && styles.pressed]}
              onPress={() => handleSourceChoice('camera')}
            >
              <Text style={styles.choiceText}>Take photo</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.choiceBtn, pressed && styles.pressed]}
              onPress={() => handleSourceChoice('library')}
            >
              <Text style={styles.choiceText}>Choose from library</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.cancelBtn, pressed && styles.pressed]}
              onPress={() => setSourceMenuOpen(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 8,
  },
  placeholder: {
    minHeight: 120,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    borderStyle: 'dashed',
    backgroundColor: theme.surface,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  placeholderTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.primary,
    marginBottom: 4,
  },
  placeholderHint: {
    fontSize: 13,
    color: theme.textMuted,
  },
  previewWrap: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surface,
    overflow: 'hidden',
  },
  preview: {
    width: '100%',
    height: 220,
    backgroundColor: theme.background,
  },
  previewActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  linkBtn: {
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.primary,
  },
  removeText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.danger,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  dialog: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: theme.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.border,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 8,
  },
  dialogMessage: {
    fontSize: 15,
    lineHeight: 22,
    color: theme.textMuted,
    marginBottom: 16,
  },
  choiceBtn: {
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: 'center',
    marginBottom: 10,
  },
  choiceText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.primary,
  },
  cancelBtn: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.textMuted,
  },
});
