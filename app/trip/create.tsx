import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { generateInviteCode } from '@/lib/invite';
import { formatSupabaseError } from '@/lib/supabase-errors';
import { supabase } from '@/lib/supabase';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'INR', 'SGD', 'HKD', 'TWD'];

export default function CreateTripScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!user) return;
    if (!name.trim()) {
      Alert.alert('Name required', 'Give your trip a name.');
      return;
    }

    setError(null);
    setLoading(true);
    const inviteCode = generateInviteCode();

    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .insert({
        name: name.trim(),
        currency,
        invite_code: inviteCode,
        created_by: user.id,
      })
      .select()
      .single();

    if (tripError || !trip) {
      const message = formatSupabaseError(tripError);
      setLoading(false);
      setError(message);
      Alert.alert('Could not create trip', message);
      return;
    }

    const { error: memberError } = await supabase.from('trip_members').insert({
      trip_id: trip.id,
      user_id: user.id,
      role: 'owner',
    });

    setLoading(false);

    if (memberError) {
      const message = formatSupabaseError(memberError);
      setError(message);
      Alert.alert('Could not create trip', message);
      return;
    }

    router.replace(`/trip/${trip.id}`);
  };

  return (
    <Screen scroll>
      <Input label="Trip name" value={name} onChangeText={setName} placeholder="e.g. Tokyo 2026" />
      <Input
        label="Currency (ISO code)"
        value={currency}
        onChangeText={(t) => setCurrency(t.toUpperCase().slice(0, 3))}
        placeholder="USD"
        autoCapitalize="characters"
      />
      <Text style={styles.hint}>Common: {CURRENCIES.join(', ')}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title={loading ? 'Creating…' : 'Create trip'} onPress={handleCreate} disabled={loading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: {
    fontSize: 12,
    color: theme.textMuted,
    marginTop: -8,
    marginBottom: 16,
  },
  error: {
    fontSize: 14,
    color: theme.danger,
    marginBottom: 16,
    lineHeight: 20,
  },
});
