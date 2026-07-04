import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { TextField } from '../../src/components/TextField';
import { Button } from '../../src/components/Button';

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
}

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function validate(): boolean {
    const next: FormErrors = {};
    if (name.trim().length < 2) next.name = 'Informe seu nome.';
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'Informe um e-mail válido.';
    if (password.length < 6) next.password = 'A senha deve ter ao menos 6 caracteres.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    setFormError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      await signUp({ name: name.trim(), email: email.trim(), password });
      Alert.alert('Cadastro realizado', 'Agora faça login com suas credenciais.');
      router.replace('/(auth)/login');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Não foi possível cadastrar.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Criar conta</Text>

        <TextField label="Nome" value={name} onChangeText={setName} error={errors.name} />
        <TextField
          label="E-mail"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
        />
        <TextField
          label="Senha"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          error={errors.password}
        />

        {formError ? <Text style={styles.formError}>{formError}</Text> : null}

        <Button title="Cadastrar" onPress={handleSubmit} loading={loading} />

        <Link href="/(auth)/login" style={styles.link}>
          <Text style={styles.linkText}>Já tem conta? Entrar</Text>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#fff' },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 24, color: '#111827' },
  formError: { color: '#dc2626', marginBottom: 12, textAlign: 'center' },
  link: { marginTop: 20, alignSelf: 'center' },
  linkText: { color: '#2563eb', fontWeight: '600' },
});
