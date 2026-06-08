import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

import { supabase } from '@/lib/supabase';

export const RECEIPTS_BUCKET = 'receipts';

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'image/heif': 'heif',
};

export function receiptStoragePath(
  tripId: string,
  expenseId: string,
  mimeType: string
): string {
  const ext = MIME_TO_EXT[mimeType.toLowerCase()] ?? 'jpg';
  return `${tripId}/${expenseId}.${ext}`;
}

export type ReceiptImageSource = 'camera' | 'library';

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  quality: 0.85,
};

export async function pickReceiptImage(
  source: ReceiptImageSource
): Promise<{
  uri: string;
  mimeType: string;
} | null> {
  if (source === 'camera') {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission required',
        'Allow camera access to take a receipt photo.'
      );
      return null;
    }

    const result = await ImagePicker.launchCameraAsync(PICKER_OPTIONS);
    if (result.canceled || !result.assets[0]) return null;

    const asset = result.assets[0];
    return {
      uri: asset.uri,
      mimeType: asset.mimeType ?? 'image/jpeg',
    };
  }

  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert(
      'Permission required',
      'Allow photo library access to attach a receipt image.'
    );
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
  if (result.canceled || !result.assets[0]) return null;

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    mimeType: asset.mimeType ?? 'image/jpeg',
  };
}

async function readUriAsArrayBuffer(uri: string): Promise<ArrayBuffer> {
  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error('Could not read the selected image');
  }
  return response.arrayBuffer();
}

export async function uploadReceipt(
  tripId: string,
  expenseId: string,
  localUri: string,
  mimeType: string
): Promise<{ path: string; error: Error | null }> {
  const path = receiptStoragePath(tripId, expenseId, mimeType);

  try {
    const body = await readUriAsArrayBuffer(localUri);
    const { error } = await supabase.storage.from(RECEIPTS_BUCKET).upload(path, body, {
      contentType: mimeType,
      upsert: true,
    });

    if (error) return { path, error: new Error(error.message) };
    return { path, error: null };
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Upload failed';
    return { path, error: new Error(message) };
  }
}

export async function deleteReceipt(path: string): Promise<Error | null> {
  const { error } = await supabase.storage.from(RECEIPTS_BUCKET).remove([path]);
  if (error) return new Error(error.message);
  return null;
}

export async function createReceiptSignedUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from(RECEIPTS_BUCKET)
    .createSignedUrl(path, 3600);

  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

export async function syncExpenseReceipt(options: {
  tripId: string;
  expenseId: string;
  localUri: string | null;
  localMimeType: string | null;
  removed: boolean;
  previousPath: string | null;
}): Promise<{ path: string | null; error: Error | null }> {
  const { tripId, expenseId, localUri, localMimeType, removed, previousPath } = options;

  if (removed && previousPath) {
    const deleteError = await deleteReceipt(previousPath);
    if (deleteError) return { path: null, error: deleteError };

    const { error } = await supabase
      .from('expenses')
      .update({ receipt_path: null })
      .eq('id', expenseId);

    if (error) return { path: null, error: new Error(error.message) };
    return { path: null, error: null };
  }

  if (!localUri || !localMimeType) {
    return { path: previousPath, error: null };
  }

  if (previousPath) {
    const deleteError = await deleteReceipt(previousPath);
    if (deleteError) return { path: previousPath, error: deleteError };
  }

  const { path, error: uploadError } = await uploadReceipt(
    tripId,
    expenseId,
    localUri,
    localMimeType
  );
  if (uploadError) return { path: previousPath, error: uploadError };

  const { error: updateError } = await supabase
    .from('expenses')
    .update({ receipt_path: path })
    .eq('id', expenseId);

  if (updateError) {
    await deleteReceipt(path);
    return { path: previousPath, error: new Error(updateError.message) };
  }

  return { path, error: null };
}
