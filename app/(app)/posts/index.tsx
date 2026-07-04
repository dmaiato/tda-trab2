import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { getPosts } from '../../../src/api/postsApi';
import { PostCard } from '../../../src/components/PostCard';
import { LoadingView, ErrorView } from '../../../src/components/Feedback';
import { Button } from '../../../src/components/Button';
import { useAuth } from '../../../src/context/AuthContext';
import type { Post } from '../../../src/types';

const LIMIT = 10;

export default function PostsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (targetPage: number, replace: boolean) => {
    try {
      if (replace) setError(null);
      const { items, hasMore: more } = await getPosts(targetPage, LIMIT);
      setPosts((prev) => (replace ? items : [...prev, ...items]));
      setHasMore(more);
      setPage(targetPage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar posts.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load(1, true);
    }, [load])
  );

  function handleRefresh() {
    setRefreshing(true);
    load(1, true);
  }

  function handleLoadMore() {
    if (!hasMore || loading || loadingMore) return;
    setLoadingMore(true);
    load(page + 1, false);
  }

  if (loading) return <LoadingView />;
  if (error && posts.length === 0) return <ErrorView message={error} onRetry={() => load(1, true)} />;

  return (
    <View style={styles.container}>
      <Button
        title="Novo post"
        onPress={() => router.push('/(app)/posts/create')}
        style={{ marginBottom: 12 }}
      />

      <FlatList
        data={posts}
        keyExtractor={(item, index) => String(item.id ?? index)}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onDelete={
              item.authorId != null && user?.id != null && item.authorId == user.id
                ? () =>
                    router.push({
                      pathname: '/(app)/posts/[id]/delete',
                      params: { id: String(item.id), title: item.title },
                    })
                : undefined
            }
          />
        )}
        contentContainerStyle={styles.list}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        ListEmptyComponent={<Text style={styles.empty}>Nenhum post encontrado. Crie o primeiro!</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 16 },
  list: { paddingBottom: 24 },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 40 },
});
