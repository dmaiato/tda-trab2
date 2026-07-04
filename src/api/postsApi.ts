import { Platform } from 'react-native';
import { api, buildApiUrl } from './client';
import type { CreatePostPayload, Post } from '../types';

interface ListResult {
  items: Post[];
  hasMore: boolean;
}

function extractList(data: unknown): Post[] {
  if (Array.isArray(data)) return data as Post[];
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.posts)) return obj.posts as Post[];
    if (Array.isArray(obj.data)) return obj.data as Post[];
  }
  return [];
}

export function getPostImageUrl(post: Post): string | undefined {
  const raw = post.foto || post.photo || post.photoUrl || post.imageUrl || post.image || post.imageId;
  return raw ? buildApiUrl(raw) : undefined;
}

export async function getPosts(page = 1, limit = 10): Promise<ListResult> {
  const { data } = await api.get('/posts', { params: { page, limit } });
  const items = extractList(data);
  return { items, hasMore: items.length === limit };
}

export async function getMyPosts(page = 1, limit = 10): Promise<ListResult> {
  const { data } = await api.get('/my-posts', { params: { page, limit } });
  const items = extractList(data);
  return { items, hasMore: items.length === limit };
}

async function appendPhoto(form: FormData, photoUri: string): Promise<void> {
  if (Platform.OS === 'web') {
    const response = await fetch(photoUri);
    const blob = await response.blob();
    const extension = blob.type.split('/')[1] || 'jpg';
    form.append('foto', blob, `photo-${Date.now()}.${extension}`);
  } else {
    const filename = photoUri.split('/').pop() ?? `photo-${Date.now()}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const ext = match ? match[1].toLowerCase() : 'jpg';
    const type = ext === 'png' ? 'image/png' : 'image/jpeg';
    form.append('foto', { uri: photoUri, name: filename, type } as unknown as Blob);
  }
}

export async function createPost(payload: CreatePostPayload): Promise<Post> {
  const form = new FormData();
  form.append('title', payload.title);
  form.append('content', payload.content);
  await appendPhoto(form, payload.photoUri);

  const { data } = await api.post<Post>('/posts', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function deletePost(id: string | number): Promise<void> {
  await api.delete(`/posts/${id}`);
}
