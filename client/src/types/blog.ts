export const CATEGORIES = ['MERN', 'TypeScript', 'JavaScript', 'DevOps'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Post {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: Category;
  tags: string[];
  published: boolean;
  readingTime: number;
  createdAt: string;
  updatedAt: string;
}

export interface PostsResponse {
  posts: Post[];
  total: number;
  page: number;
  totalPages: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin';
}

export interface PostInput {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  category: Category;
  tags: string[];
  published: boolean;
}

