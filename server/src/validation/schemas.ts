import { z } from 'zod';
import { CATEGORIES } from '../models/Post';

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const createPostSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(180),
  slug: z.string().trim().optional(),
  excerpt: z
    .string()
    .trim()
    .min(10, 'Excerpt must be at least 10 characters')
    .max(400),
  content: z.string().trim().min(10, 'Content must be at least 10 characters'),
  category: z.enum(CATEGORIES),
  tags: z.array(z.string().trim().min(1)).optional().default([]),
  published: z.boolean().optional().default(false),
});

export const updatePostSchema = createPostSchema.partial();

export const postQuerySchema = z.object({
  category: z.enum(CATEGORIES).optional(),
  q: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});
