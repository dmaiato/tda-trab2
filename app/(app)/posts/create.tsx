import React, { useCallback, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import { TextField } from '../../../src/components/TextField';
import { Button } from '../../../src/components/Button';
import { createPost } from '../../../src/api/postsApi';

interface FormErrors {
  title?: string;
  content?: string;
  photo?: string;
}

export default function CreatePostScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      return () => {
        setTitle('');
        setContent('');
        setPhotoUri(null);
        setErrors({});
        setFormError(null);
      };
    }, [])
  );

  function resetForm() {
    setTitle('');
    setContent('');
    setPhotoUri(null);
    setErrors({});
    setFormError(null);
  }

  async function pickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permissão necessária', 'Precisamos de acesso às suas fotos para anexar uma imagem ao post.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });

    if (!result.canceled && result.assets?.length > 0) {
      setPhotoUri(result.assets[0].uri);
      setErrors((prev) => ({ ...prev, photo: undefined }));
    }
  }

  function validate(): boolean {
    const next: FormErrors = {};
    if (title.trim().length < 3) next.title = 'Informe um título com ao menos 3 caracteres.';
    if (content.trim().length < 5) next.content = 'Informe um conteúdo com ao menos 5 caracteres.';
    if (!photoUri) next.photo = 'Selecione uma foto para o post.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    setFormError(null);
    if (!validate() || !photoUri) return;
    setLoading(true);
    try {
      await createPost({ title: title.trim(), content: content.trim(), photoUri });
      resetForm();
      router.back();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Não foi possível criar o post.');
    } finally {
      setLoading(false);
    }
  }

  function handleCancel() {
    resetForm();
    router.back();
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Novo post</Text>

      <Pressable onPress={pickImage} style={styles.imagePicker}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.preview} />
        ) : (
          <Text style={styles.imagePlaceholder}>Toque para selecionar uma foto</Text>
        )}
      </Pressable>
      {errors.photo ? <Text style={styles.errorText}>{errors.photo}</Text> : null}

      <TextField label="Título" value={title} onChangeText={setTitle} error={errors.title} />
      <TextField
        label="Conteúdo"
        value={content}
        onChangeText={setContent}
        error={errors.content}
        multiline
        numberOfLines={5}
        style={{ minHeight: 100, textAlignVertical: 'top' }}
      />

      {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

      <Button title="Publicar" onPress={handleSubmit} loading={loading} />
      <Button title="Cancelar" variant="outline" onPress={handleCancel} style={{ marginTop: 12 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, maxWidth: 480, width: '100%', alignSelf: 'center' },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 20, color: '#111827' },
  imagePicker: {
    height: 180,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  preview: { width: '100%', height: '100%' },
  imagePlaceholder: { color: '#6b7280' },
  errorText: { color: '#dc2626', fontSize: 12, marginBottom: 16 },
});
