import { Image } from 'expo-image';
import { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ImageStyle,
  type StyleProp,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { theme } from '@/constants/theme';

type ReceiptImageViewerProps = {
  uri: string;
  style?: StyleProp<ImageStyle>;
  hint?: string;
};

export function ReceiptImageViewer({
  uri,
  style,
  hint = 'Tap to enlarge',
}: ReceiptImageViewerProps) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="View receipt full screen"
        style={({ pressed }) => [pressed && styles.thumbnailPressed]}
      >
        <Image source={{ uri }} style={[styles.thumbnail, style]} contentFit="contain" />
        <Text style={styles.hint}>{hint}</Text>
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.overlay}>
          <Image source={{ uri }} style={styles.fullImage} contentFit="contain" />
          <Pressable
            onPress={() => setOpen(false)}
            style={[styles.closeBtn, { top: insets.top + 12 }]}
            accessibilityRole="button"
            accessibilityLabel="Close receipt viewer"
          >
            <Text style={styles.closeText}>Close</Text>
          </Pressable>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  thumbnail: {
    width: '100%',
    height: 280,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surface,
  },
  thumbnailPressed: {
    opacity: 0.92,
  },
  hint: {
    marginTop: 8,
    fontSize: 13,
    color: theme.textMuted,
    textAlign: 'center',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 48,
  },
  fullImage: {
    flex: 1,
    width: '100%',
  },
  closeBtn: {
    position: 'absolute',
    right: 16,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  closeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
