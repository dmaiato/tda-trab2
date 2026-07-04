import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getPostImageUrl } from '../api/postsApi';
import type { Post } from '../types';

interface Props {
  post: Post;
  onDelete?: () => void;
}

export function PostCard({ post, onDelete }: Props) {
  const imageUrl = getPostImageUrl(post);

  return (
    <View style={styles.card}>
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.placeholderText}>Sem imagem</Text>
        </View>
      )}

      <View style={styles.body}>
        <Text style={styles.title}>{post.title}</Text>
        <Text style={styles.content}>{post.content}</Text>

        {onDelete ? (
          <Pressable onPress={onDelete} style={styles.deleteButton}>
            <Text style={styles.deleteText}>Excluir</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  image: { width: '100%', height: 200, backgroundColor: '#f3f4f6' },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  placeholderText: { color: '#9ca3af' },
  body: { padding: 14 },
  title: { fontSize: 17, fontWeight: '700', marginBottom: 6, color: '#111827' },
  content: { fontSize: 14, color: '#374151', lineHeight: 20 },
  deleteButton: {
    alignSelf: 'flex-end',
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#fee2e2',
  },
  deleteText: { color: '#dc2626', fontWeight: '600', fontSize: 13 },
});
