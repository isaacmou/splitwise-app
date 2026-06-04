import { Tabs } from 'expo-router';
import { Pressable, Text } from 'react-native';

import { theme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';

export default function TabLayout() {
  const { signOut } = useAuth();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        headerStyle: { backgroundColor: theme.surface },
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="trips"
        options={{
          title: 'My trips',
          tabBarLabel: 'Trips',
          headerRight: () => (
            <Pressable onPress={() => signOut()} style={{ marginRight: 16 }}>
              <Text style={{ color: theme.primary, fontWeight: '600' }}>Sign out</Text>
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen
        name="join"
        options={{
          title: 'Join trip',
          tabBarLabel: 'Join',
        }}
      />
    </Tabs>
  );
}
