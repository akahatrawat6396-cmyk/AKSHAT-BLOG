import { Router } from 'express';
import { FilterQuery } from 'mongoose';
import { requireAdmin } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { IPost, Post } from '../models/Post';
import { asyncHandler } from '../utils/asyncHandler';
import { slugify } from '../utils/slugify';
import {
  createPostSchema,
  postQuerySchema,
  updatePostSchema,
} from '../validation/schemas';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildPostFilter(
  query: { category?: string; q?: string },
  publishedOnly: boolean
): FilterQuery<IPost> {
  const filter: FilterQuery<IPost> = {};

  if (publishedOnly) {
    filter.published = true;
  }
  if (query.category) {
    filter.category = query.category;
  }
  if (query.q) {
    const regex = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [
      { title: regex },
      { excerpt: regex },
      { content: regex },
      { tags: regex },
    ];
  }

  return filter;
}

export const postsRouter = Router();
export const adminPostsRouter = Router();

// Public: list published posts with optional category, search query, and pagination
postsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const query = postQuerySchema.parse(req.query);
    const filter = buildPostFilter(query, true);
    const skip = (query.page - 1) * query.limit;

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(query.limit)
        .select('-content'),
      Post.countDocuments(filter),
    ]);

    res.json({
      posts,
      total,
      page: query.page,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    });
  })
);

// Public: get single published post by slug
postsRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const post = await Post.findOne({ slug: req.params.slug, published: true });
    if (!post) {
      throw new AppError('Post not found', 404);
    }
    res.json({ post });
  })
);

// Admin: list all posts (including drafts)
adminPostsRouter.get(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const query = postQuerySchema.parse(req.query);
    const filter = buildPostFilter(query, false);
    const posts = await Post.find(filter).sort({ createdAt: -1 });
    res.json({ posts });
  })
);

// Admin: create a post
postsRouter.post(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const data = createPostSchema.parse(req.body);
    const baseSlug = slugify(data.slug || data.title);
    if (!baseSlug) {
      throw new AppError('Unable to generate a valid slug from title', 400);
    }

    let slug = baseSlug;
    if (!data.slug) {
      const exists = await Post.exists({ slug });
      if (exists) {
        slug = `${baseSlug}-${Date.now().toString(36)}`;
      }
    }

    const post = await Post.create({
      ...data,
      slug,
    });

    res.status(201).json({ post });
  })
);

// Admin: update a post
postsRouter.put(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const data = updatePostSchema.parse(req.body);
    const post = await Post.findById(req.params.id);
    if (!post) {
      throw new AppError('Post not found', 404);
    }

    if (data.title !== undefined) post.title = data.title;
    if (data.slug !== undefined) {
      const nextSlug = slugify(data.slug);
      if (!nextSlug) {
        throw new AppError('Invalid slug', 400);
      }
      post.slug = nextSlug;
    }
    if (data.excerpt !== undefined) post.excerpt = data.excerpt;
    if (data.content !== undefined) post.content = data.content;
    if (data.category !== undefined) post.category = data.category;
    if (data.tags !== undefined) post.tags = data.tags;
    if (data.published !== undefined) post.published = data.published;

    await post.save();
    res.json({ post });
  })
);

// Admin: delete a post
postsRouter.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const deleted = await Post.findByIdAndDelete(req.params.id);
    if (!deleted) {
      throw new AppError('Post not found', 404);
    }
    res.json({ message: 'Post deleted' });
  })
);
