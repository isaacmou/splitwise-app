import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { isSupabaseConfigured } from '@/lib/supabase';

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    if (!isSupabaseConfigured) {
      router.push('/setup');
      return;
    }
    if (!displayName.trim() || !email.trim() || password.length < 6) {
      setError('Name, email, and password (6+ chars) required.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const { error: signUpError, session } = await signUp(
        email.trim(),
        password,
        displayName.trim()
      );
      if (signUpError) {
        setError(signUpError);
        return;
      }
      if (session) {
        router.replace('/(tabs)/trips');
        return;
      }
      setError('Account created. Turn off Confirm email in Supabase to sign in without verification.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <Text style={styles.title}>Create account</Text>

        <Input
          label="Display name"
          value={displayName}
          onChangeText={(value) => {
            setDisplayName(value);
            if (error) setError(null);
          }}
        />
        <Input
          label="Email"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            if (error) setError(null);
          }}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <Input
          label="Password"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            if (error) setError(null);
          }}
          secureTextEntry
        />

        <Button
          title={loading ? 'Creating…' : 'Sign up'}
          onPress={handleRegister}
          disabled={loading}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Have an account? </Text>
          <Link href="/(auth)/login" style={styles.link}>
            Sign in
          </Link>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'center' },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 24,
    textAlign: 'center',
  },
  error: {
    marginTop: 12,
    fontSize: 14,
    color: theme.danger,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  footerText: { color: theme.textMuted },
  link: { color: theme.primary, fontWeight: '600' },
});
