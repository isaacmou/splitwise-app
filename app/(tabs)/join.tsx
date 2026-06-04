import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

export default function JoinTabScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleJoin = async () => {
    if (!user) return;
    const trimmed = code.trim().toUpperCase();
    if (trimmed.length < 6) {
      Alert.alert('Invalid code', 'Enter the invite code from your trip organizer.');
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.rpc('join_trip_by_code', { p_code: trimmed });
    setLoading(false);

    if (error) {
      Alert.alert('Could not join', error.message);
      return;
    }

    router.push(`/trip/${data}`);
  };

  return (
    <Screen>
      <Text style={styles.title}>Join a trip</Text>
      <Text style={styles.subtitle}>
        Ask your friend for the invite code from their trip screen.
      </Text>
      <Input
        label="Invite code"
        value={code}
        onChangeText={setCode}
        autoCapitalize="characters"
        placeholder="e.g. ABC12XYZ"
      />
      <Button title={loading ? 'Joining…' : 'Join trip'} onPress={handleJoin} disabled={loading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: theme.textMuted,
    marginBottom: 24,
    lineHeight: 22,
  },
});
