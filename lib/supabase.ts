import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

import { supabaseStorage } from '@/lib/supabase-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured =
  supabaseUrl.length > 0 &&
  supabaseAnonKey.length > 0 &&
  !supabaseUrl.includes('your-project');

function createSupabaseClient() {
  if (!isSupabaseConfigured) {
    // Placeholder avoids crash before .env is loaded; API calls will fail until configured.
    return createClient('https://placeholder.supabase.co', 'placeholder-key', {
      auth: { storage: supabaseStorage, persistSession: false },
    });
  }
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: supabaseStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
}

export const supabase = createSupabaseClient();
