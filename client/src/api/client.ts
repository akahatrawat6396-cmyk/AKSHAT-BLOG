import { Category, Post, PostInput, PostsResponse, User } from '../types/blog';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export function fetchPosts(params: {
  category?: Category | string;
  q?: string;
  page?: number;
  limit?: number;
}): Promise<PostsResponse> {
  const search = new URLSearchParams();
  if (params.category) search.set('category', params.category);
  if (params.q) search.set('q', params.q);
  if (params.page) search.set('page', String(params.page));
  if (params.limit) search.set('limit', String(params.limit));

  const qs = search.toString();
  return apiRequest<PostsResponse>(`/api/posts${qs ? `?${qs}` : ''}`);
}

export function fetchPostBySlug(slug: string): Promise<{ post: Post }> {
  return apiRequest<{ post: Post }>(`/api/posts/${encodeURIComponent(slug)}`);
}

export function loginRequest(
  email: string,
  password: string
): Promise<{ token: string; user: User }> {
  return apiRequest<{ token: string; user: User }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function fetchCurrentUser(token: string): Promise<{ user: User }> {
  return apiRequest<{ user: User }>('/api/auth/me', {}, token);
}

export function fetchAdminPosts(token: string): Promise<{ posts: Post[] }> {
  return apiRequest<{ posts: Post[] }>('/api/admin/posts', {}, token);
}

export function createPost(
  token: string,
  input: PostInput
): Promise<{ post: Post }> {
  return apiRequest<{ post: Post }>(
    '/api/posts',
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
    token
  );
}

export function updatePost(
  token: string,
  id: string,
  input: Partial<PostInput>
): Promise<{ post: Post }> {
  return apiRequest<{ post: Post }>(
    `/api/posts/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(input),
    },
    token
  );
}

export function deletePost(
  token: string,
  id: string
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `/api/posts/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
    token
  );
}
