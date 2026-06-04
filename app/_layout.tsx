import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ConfirmProvider } from '@/providers/ConfirmProvider';
import { QueryProvider } from '@/providers/QueryProvider';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

function AuthGate({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuth = segments[0] === '(auth)';
    const inJoin = segments[0] === 'join';

    if (!session && !inAuth && !inJoin) {
      router.replace('/(auth)/login');
    } else if (session && inAuth) {
      router.replace('/(tabs)/trips');
    }
  }, [session, loading, segments, router]);

  return <>{children}</>;
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <QueryProvider>
      <AuthProvider>
        <ConfirmProvider>
          <AuthGate>
            <Stack screenOptions={{ headerTintColor: '#0d9488' }}>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="trip/create" options={{ title: 'New trip' }} />
            <Stack.Screen name="trip/[id]/index" options={{ title: 'Trip' }} />
            <Stack.Screen name="trip/[id]/add-expense" options={{ title: 'Add expense' }} />
            <Stack.Screen
              name="trip/[id]/expense/[expenseId]"
              options={{ title: 'Expense' }}
            />
            <Stack.Screen
              name="trip/[id]/expense/[expenseId]/edit"
              options={{ title: 'Edit expense' }}
            />
            <Stack.Screen name="trip/[id]/balances" options={{ title: 'Balances' }} />
            <Stack.Screen name="trip/[id]/settle-up" options={{ title: 'Settle up' }} />
            <Stack.Screen name="join/[code]" options={{ title: 'Join trip' }} />
            <Stack.Screen name="setup" options={{ title: 'Setup' }} />
            </Stack>
          </AuthGate>
        </ConfirmProvider>
      </AuthProvider>
    </QueryProvider>
  );
}
