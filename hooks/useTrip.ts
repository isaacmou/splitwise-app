import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { supabase } from '@/lib/supabase';
import { acquireTripRealtime } from '@/lib/trip-realtime';
import type { ExpenseWithSplits, Payment, TripMember, TripWithMembers } from '@/types/database';

export function useTrip(tripId: string | undefined) {
  return useQuery({
    queryKey: ['trip', tripId],
    enabled: !!tripId,
    queryFn: async (): Promise<TripWithMembers> => {
      const { data, error } = await supabase
        .from('trips')
        .select('*, trip_members(*, profiles(*))')
        .eq('id', tripId!)
        .single();

      if (error) throw error;
      return data as unknown as TripWithMembers;
    },
  });
}

export function useTripMembers(tripId: string | undefined) {
  const trip = useTrip(tripId);
  return {
    ...trip,
    members: (trip.data?.trip_members ?? []) as TripMember[],
  };
}

export function useExpenses(tripId: string | undefined) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['expenses', tripId],
    enabled: !!tripId,
    queryFn: async (): Promise<ExpenseWithSplits[]> => {
      const { data, error } = await supabase
        .from('expenses')
        .select('*, expense_splits(*, profiles(*))')
        .eq('trip_id', tripId!)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data ?? []) as unknown as ExpenseWithSplits[];
    },
  });

  useEffect(() => {
    if (!tripId) return;
    return acquireTripRealtime(tripId, queryClient);
  }, [tripId, queryClient]);

  return query;
}

export function useExpense(tripId: string | undefined, expenseId: string | undefined) {
  const query = useExpenses(tripId);
  const expense = query.data?.find((e) => e.id === expenseId);

  return { ...query, expense };
}

export function usePayments(tripId: string | undefined) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['payments', tripId],
    enabled: !!tripId,
    queryFn: async (): Promise<Payment[]> => {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('trip_id', tripId!)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data ?? []) as Payment[];
    },
  });

  useEffect(() => {
    if (!tripId) return;
    return acquireTripRealtime(tripId, queryClient);
  }, [tripId, queryClient]);

  return query;
}
