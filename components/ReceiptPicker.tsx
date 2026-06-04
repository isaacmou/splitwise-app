import { Image } from 'expo-image';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import { useReceiptUrl } from '@/hooks/useReceiptUrl';
import { pickReceiptImage } from '@/lib/receipts';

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

  const previewUri = localUri ?? signedUrlQuery.data ?? null;
  const showPreview = !!previewUri;
  const loadingExisting = !localUri && !!receiptPath && signedUrlQuery.isLoading;

  const handlePick = async () => {
    if (disabled || picking) return;
    setPicking(true);
    const picked = await pickReceiptImage();
    setPicking(false);
    if (picked) onPick(picked.uri, picked.mimeType);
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
            {picking ? 'Opening photo library…' : 'Add receipt photo'}
          </Text>
          <Text style={styles.placeholderHint}>Tap to choose from your library</Text>
        </Pressable>
      )}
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
});
