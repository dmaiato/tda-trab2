import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '../../../../src/components/Button';
import { deletePost } from '../../../../src/api/postsApi';

export default function DeletePostScreen() {
  const { id, title } = useLocalSearchParams<{ id: string; title?: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setLoading(true);
    setError(null);
    try {
      await deletePost(id);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível excluir o post.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Excluir post?</Text>
      <Text style={styles.subtitle}>
        Tem certeza que deseja excluir {title ? `"${title}"` : 'este post'}? Essa ação não pode ser
        desfeita.
      </Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.buttons}>
        <Button
          title="Excluir definitivamente"
          variant="danger"
          onPress={handleConfirm}
          loading={loading}
          style={{ paddingHorizontal: 24 }}
        />
        <Button
          title="Cancelar"
          variant="outline"
          onPress={() => router.back()}
          disabled={loading}
          style={{ paddingHorizontal: 24 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 12, color: '#111827' },
  subtitle: { textAlign: 'center', color: '#374151', marginBottom: 8, lineHeight: 20 },
  error: { color: '#dc2626', marginTop: 8, textAlign: 'center' },
  buttons: { width: '100%', gap: 12, marginTop: 24 },
});
