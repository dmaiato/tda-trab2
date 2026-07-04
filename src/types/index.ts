
export interface User {
  id?: string;
  name: string;
  email: string;
}

export interface UsersListResponse {
  count: number;
  users: User[];
}

export interface Post {
  id: string | number;
  title: string;
  content: string;
  foto?: string;
  photo?: string;
  photoUrl?: string;
  imageUrl?: string;
  image?: string;
  imageId?: string;
  userId?: string | number;
  authorId?: string | number;
  createdAt?: string;
  [key: string]: unknown;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  jwt: string;
}

export interface CreatePostPayload {
  title: string;
  content: string;
  photoUri: string;
}
