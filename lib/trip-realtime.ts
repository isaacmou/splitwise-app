import type { QueryClient } from '@tanstack/react-query';
import type { RealtimeChannel } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

type Entry = {
  channel: RealtimeChannel;
  refs: number;
};

const entries = new Map<string, Entry>();

/** One realtime channel per trip; safe when multiple screens use useExpenses for the same trip. */
export function acquireTripRealtime(tripId: string, queryClient: QueryClient): () => void {
  const existing = entries.get(tripId);
  if (existing) {
    existing.refs += 1;
    return () => releaseTripRealtime(tripId);
  }

  const channel = supabase
    .channel(`trip-${tripId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'expenses', filter: `trip_id=eq.${tripId}` },
      () => {
        queryClient.invalidateQueries({ queryKey: ['expenses', tripId] });
        queryClient.invalidateQueries({ queryKey: ['trip', tripId] });
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'expense_splits' },
      () => {
        queryClient.invalidateQueries({ queryKey: ['expenses', tripId] });
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'payments', filter: `trip_id=eq.${tripId}` },
      () => {
        queryClient.invalidateQueries({ queryKey: ['payments', tripId] });
      }
    )
    .subscribe();

  entries.set(tripId, { channel, refs: 1 });
  return () => releaseTripRealtime(tripId);
}

function releaseTripRealtime(tripId: string): void {
  const entry = entries.get(tripId);
  if (!entry) return;
  entry.refs -= 1;
  if (entry.refs <= 0) {
    supabase.removeChannel(entry.channel);
    entries.delete(tripId);
  }
}
