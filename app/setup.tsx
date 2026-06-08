import { StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';

export default function SetupScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Setup required' }} />
      <Screen scroll>
        <Text style={styles.title}>Connect Supabase</Text>
        <Text style={styles.body}>
          Create a project at supabase.com, run the SQL migration in{' '}
          <Text style={styles.code}>supabase/migrations/001_initial.sql</Text>, then in{' '}
          <Text style={styles.code}>Authentication → Providers → Email</Text> turn off{' '}
          <Text style={styles.code}>Confirm email</Text> so new users can sign in right away.
        </Text>
        <Text style={styles.body}>
          Add your credentials to a <Text style={styles.code}>.env</Text> file:
        </Text>
        <View style={styles.codeBlock}>
          <Text style={styles.codeText}>
            EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co{'\n'}
            EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
          </Text>
        </View>
        <Text style={styles.body}>
          Restart the Expo dev server after saving .env. See README.md for full instructions.
        </Text>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 12,
  },
  body: {
    fontSize: 16,
    color: theme.textMuted,
    lineHeight: 24,
    marginBottom: 12,
  },
  code: {
    fontFamily: 'SpaceMono',
    color: theme.primary,
  },
  codeBlock: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.border,
    marginVertical: 12,
  },
  codeText: {
    fontFamily: 'SpaceMono',
    fontSize: 12,
    color: theme.text,
    lineHeight: 20,
  },
});
