# Social App — Trabalho II (Tópicos em Desenvolvimento de Aplicativos)

App em **React Native + Expo + TypeScript** (com suporte a **Expo Web**) que consome a
API em `https://simple-api-ngvw.onrender.com`.

## Como rodar

```bash
npm install
npx expo start   # abre o menu (pressione "w" para rodar no navegador)
```

Todas as versões no `package.json` já estão fixadas exatamente conforme o
`bundledNativeModules.json` do Expo SDK 52, então não é necessário rodar
`npx expo install --fix`.

- `npx expo start --web` roda direto no navegador.
- `npx expo start --android` / `--ios` rodam no emulador/dispositivo (precisa do Expo Go
  ou de um build de desenvolvimento).

> A API no Render está no plano free e "dorme" quando não é usada — a primeira
> requisição depois de um tempo parado pode demorar ~30s a 1min para responder.

## Arquitetura

- **Navegação**: [Expo Router](https://docs.expo.dev/router/introduction/) (file-based),
  funciona nativamente em iOS/Android/Web sem configuração extra.
  - `app/(auth)` — telas de Login e Cadastro (não autenticado)
  - `app/(app)` — Tabs de Posts e Usuários (autenticado)
- **Estado global**: Context API + `useReducer` (`src/context/AuthContext.tsx`) guarda o
  usuário logado e o token JWT, e expõe `signIn`, `signUp`, `signOut`.
- **Armazenamento local**: `@react-native-async-storage/async-storage`
  (`src/utils/storage.ts`), que funciona em nativo e também no Expo Web (usa `localStorage`
  por baixo dos panos).
- **Cliente HTTP**: `axios` (`src/api/client.ts`) com interceptor que injeta
  automaticamente `Authorization: Bearer <jwt>` em toda requisição, e normaliza mensagens
  de erro vindas da API.

## Endpoints utilizados

| Ação                      | Método/Rota            | Observação |
|---------------------------|-------------------------|------------|
| Cadastro                  | `POST /users`           | `{ name, email, password }` |
| Login                     | `POST /login`           | retorna `{ user, jwt }` |
| Listagem de usuários      | `GET /users?page&limit` | retorna `{ count, users: [{name,email}] }` |
| Listagem de posts         | `GET /posts?page&limit` | requer JWT |
| Meus posts                | `GET /my-posts`         | requer JWT (implementado em `src/api/postsApi.ts`, disponível para uso futuro) |
| Criar post                | `POST /posts`           | `multipart/form-data`: `title`, `content`, `foto` (arquivo) |
| Excluir post              | `DELETE /posts/{id}`    | requer JWT |

## Estrutura de telas (conforme especificação do trabalho)

1. Tela de Cadastro — `app/(auth)/register.tsx`
2. Tela de Login — `app/(auth)/login.tsx`
3. Tela de Listagem de Usuários — `app/(app)/users/index.tsx`
4. Tela de Listagem de Posts — `app/(app)/posts/index.tsx`
5. Tela de Criação de Posts — `app/(app)/posts/create.tsx`
6. Tela de Excluir Post (com confirmação) — `app/(app)/posts/[id]/delete.tsx`
