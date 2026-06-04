import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

export default function JoinDeepLinkScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const router = useRouter();
  const { session, loading: authLoading } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!session) {
      router.replace(`/(auth)/login`);
      return;
    }

    const join = async () => {
      const trimmed = (code ?? '').trim().toUpperCase();
      if (!trimmed) {
        setError('Missing invite code');
        return;
      }

      const { data, error: joinError } = await supabase.rpc('join_trip_by_code', {
        p_code: trimmed,
      });

      if (joinError) {
        setError(joinError.message);
        return;
      }

      router.replace(`/trip/${data}`);
    };

    join();
  }, [authLoading, session, code, router]);

  return (
    <View style={styles.center}>
      {error ? (
        <>
          <Text style={styles.error}>{error}</Text>
          <Text style={styles.link} onPress={() => router.replace('/(tabs)/join')}>
            Try entering code manually
          </Text>
        </>
      ) : (
        <>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={styles.text}>Joining trip…</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: theme.background,
  },
  text: { marginTop: 12, color: theme.textMuted },
  error: { color: theme.danger, textAlign: 'center', marginBottom: 16 },
  link: { color: theme.primary, fontWeight: '600' },
});
