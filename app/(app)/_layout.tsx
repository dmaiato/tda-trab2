import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';

export default function AppLayout() {
  const { signOut } = useAuth();

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: '#2563eb',
        headerRight: () => (
          <Pressable onPress={signOut} style={styles.logout}>
            <Text style={styles.logoutText}>Sair</Text>
          </Pressable>
        ),
      }}
    >
      <Tabs.Screen
        name="posts/index"
        options={{
          title: 'Posts',
          tabBarIcon: ({ color, size }) => <Ionicons name="images-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="users/index"
        options={{
          title: 'Usuários',
          tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={color} />,
        }}
      />
      {/* Telas acessíveis via navegação, mas ocultas da tab bar */}
      <Tabs.Screen name="posts/create" options={{ href: null, title: 'Novo post' }} />
      <Tabs.Screen name="posts/[id]/delete" options={{ href: null, title: 'Excluir post' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  logout: { paddingHorizontal: 16, paddingVertical: 8 },
  logoutText: { color: '#dc2626', fontWeight: '600', fontSize: 15 },
});
