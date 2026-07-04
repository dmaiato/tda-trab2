import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { getUsers } from '../../../src/api/usersApi';
import { LoadingView, ErrorView } from '../../../src/components/Feedback';
import { Button } from '../../../src/components/Button';
import type { User } from '../../../src/types';

const LIMIT = 10;

export default function UsersScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const { users: list, count: total } = await getUsers(targetPage, LIMIT);
      setUsers(list);
      setCount(total);
      setPage(targetPage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar usuários.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(1);
    }, [load])
  );

  const totalPages = Math.max(1, Math.ceil(count / LIMIT));

  if (loading && users.length === 0) return <LoadingView />;
  if (error && users.length === 0) return <ErrorView message={error} onRetry={() => load(1)} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={users}
        keyExtractor={(item, index) => (item.id ? String(item.id) : `${item.email}-${index}`)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.email}>{item.email}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Nenhum usuário encontrado.</Text>}
        contentContainerStyle={styles.list}
      />

      <View style={styles.pagination}>
        <Button
          title="Anterior"
          variant="outline"
          onPress={() => load(page - 1)}
          disabled={page <= 1 || loading}
          style={styles.pageButton}
        />
        <Text style={styles.pageLabel}>
          {page} / {totalPages}
        </Text>
        <Button
          title="Próxima"
          variant="outline"
          onPress={() => load(page + 1)}
          disabled={page >= totalPages || loading}
          style={styles.pageButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 16 },
  list: { paddingBottom: 12 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  name: { fontSize: 16, fontWeight: '700', color: '#111827' },
  email: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 40 },
  pagination: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12 },
  pageButton: { flex: 1, marginHorizontal: 4 },
  pageLabel: { fontWeight: '600', color: '#111827' },
});
