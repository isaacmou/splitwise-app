import type { PostgrestError } from '@supabase/supabase-js';

export function formatSupabaseError(error: PostgrestError | null): string {
  if (!error) return 'Something went wrong. Please try again.';

  const msg = error.message?.trim();
  if (msg) return msg;

  if (error.code === '42501' || error.code === 'PGRST301') {
    return 'Permission denied. Sign in again or contact support if this continues.';
  }

  return 'Something went wrong. Please try again.';
}
