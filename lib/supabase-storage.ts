import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

/** In-memory store for Node SSR where `window` is unavailable. */
const memoryStore = new Map<string, string>();

function isServer(): boolean {
  return typeof window === 'undefined';
}

/**
 * Supabase auth storage that works on native, web client, and Expo web SSR.
 * AsyncStorage alone crashes SSR because its web impl reads `window` at import time.
 */
export const supabaseStorage = {
  getItem: async (key: string): Promise<string | null> => {
    if (isServer()) {
      return memoryStore.get(key) ?? null;
    }
    if (Platform.OS === 'web') {
      return window.localStorage.getItem(key);
    }
    return AsyncStorage.getItem(key);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (isServer()) {
      memoryStore.set(key, value);
      return;
    }
    if (Platform.OS === 'web') {
      window.localStorage.setItem(key, value);
      return;
    }
    await AsyncStorage.setItem(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    if (isServer()) {
      memoryStore.delete(key);
      return;
    }
    if (Platform.OS === 'web') {
      window.localStorage.removeItem(key);
      return;
    }
    await AsyncStorage.removeItem(key);
  },
};
