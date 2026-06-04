import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Trip } from '@/types/database';

export function useTrips() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['trips', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Trip[]> => {
      const { data, error } = await supabase
        .from('trip_members')
        .select('trips(*)')
        .eq('user_id', user!.id);

      if (error) throw error;

      return ((data ?? []) as { trips: Trip | Trip[] | null }[])
        .map((row) => (Array.isArray(row.trips) ? row.trips[0] : row.trips))
        .filter((trip): trip is Trip => trip != null)
        .sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    },
  });
}
