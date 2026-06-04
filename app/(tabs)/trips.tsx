import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { EmptyState, LoadingScreen, Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { useTrips } from '@/hooks/useTrips';
import { formatRelativeDate } from '@/lib/format';

export default function TripsScreen() {
  const router = useRouter();
  const { data: trips, isLoading, refetch, isRefetching, error } = useTrips();

  if (isLoading) return <LoadingScreen />;

  return (
    <Screen style={styles.screen}>
      <Button
        title="+ New trip"
        onPress={() => router.push('/trip/create')}
        style={styles.newButton}
      />

      {error ? (
        <Text style={styles.error}>{(error as Error).message}</Text>
      ) : null}

      <FlatList
        data={trips ?? []}
        keyExtractor={(item) => item.id}
        refreshing={isRefetching}
        onRefresh={refetch}
        contentContainerStyle={trips?.length ? undefined : styles.listEmpty}
        ListEmptyComponent={
          <EmptyState
            title="No trips yet"
            subtitle="Create a trip or join one with an invite code"
          />
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(`/trip/${item.id}`)}
          >
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardMeta}>
              {item.currency} · {formatRelativeDate(item.created_at)}
            </Text>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  newButton: { marginBottom: 16 },
  card: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text,
  },
  cardMeta: {
    marginTop: 4,
    fontSize: 13,
    color: theme.textMuted,
  },
  listEmpty: { flexGrow: 1 },
  error: {
    color: theme.danger,
    marginBottom: 12,
  },
});
