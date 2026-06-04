import { Redirect } from 'expo-router';

import { useAuth } from '@/contexts/AuthContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import { LoadingScreen } from '@/components/ui/Screen';

export default function Index() {
  const { session, loading } = useAuth();

  if (!isSupabaseConfigured) {
    return <Redirect href="/setup" />;
  }

  if (loading) {
    return <LoadingScreen />;
  }

  if (session) {
    return <Redirect href="/(tabs)/trips" />;
  }

  return <Redirect href="/(auth)/login" />;
}
