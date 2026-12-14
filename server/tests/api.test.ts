import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '../src/config/env';
import { createApp } from '../src/index';
import { createLoginRateLimiter } from '../src/middleware/rateLimit';
import { Post } from '../src/models/Post';
import { User } from '../src/models/User';

function makeAdminToken(): string {
  return jwt.sign(
    { userId: 'admin-1', email: 'admin@akshatblog.dev', role: 'admin' },
    env.jwtSecret,
    { expiresIn: '1h' }
  );
}

describe('Blog API', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns health check status', async () => {
    const app = createApp();
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('limits CORS to configured clientUrl', async () => {
    const app = createApp();

    const allowed = await request(app)
      .get('/api/health')
      .set('Origin', env.clientUrl);
    expect(allowed.headers['access-control-allow-origin']).toBe(env.clientUrl);

    const blocked = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-site.example.com');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });

  describe('Auth & Login Rate Limiting', () => {
    it('validates login input with Zod', async () => {
      const app = createApp();
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'not-an-email', password: '123' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Validation failed');
    });

    it('logs in admin and returns JWT', async () => {
      const app = createApp();
      vi.spyOn(User, 'findOne').mockReturnValue({
        select: vi.fn().mockResolvedValue({
          _id: 'admin-1',
          name: 'Akshat',
          email: 'admin@akshatblog.dev',
          role: 'admin',
          comparePassword: vi.fn().mockResolvedValue(true),
        }),
      } as never);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@akshatblog.dev', password: 'changeme123' });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeTypeOf('string');
      expect(res.body.user.email).toBe('admin@akshatblog.dev');
    });

    it('rejects invalid credentials with 401', async () => {
      const app = createApp();
      vi.spyOn(User, 'findOne').mockReturnValue({
        select: vi.fn().mockResolvedValue({
          _id: 'admin-1',
          email: 'admin@akshatblog.dev',
          role: 'admin',
          comparePassword: vi.fn().mockResolvedValue(false),
        }),
      } as never);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@akshatblog.dev', password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Invalid email or password');
    });

    it('rate limits repeated login attempts', async () => {
      const app = createApp({ loginLimiter: createLoginRateLimiter(2) });
      vi.spyOn(User, 'findOne').mockReturnValue({
        select: vi.fn().mockResolvedValue(null),
      } as never);

      await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@akshatblog.dev', password: 'wrongpassword' });
      await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@akshatblog.dev', password: 'wrongpassword' });

      const blocked = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@akshatblog.dev', password: 'wrongpassword' });

      expect(blocked.status).toBe(429);
      expect(blocked.body.error).toContain('Too many login attempts');
    });

    it('protects /api/auth/me without a token and succeeds with token', async () => {
      const app = createApp();
      const unauth = await request(app).get('/api/auth/me');
      expect(unauth.status).toBe(401);

      vi.spyOn(User, 'findById').mockReturnValue({
        select: vi.fn().mockResolvedValue({
          _id: 'admin-1',
          name: 'Akshat',
          email: 'admin@akshatblog.dev',
          role: 'admin',
        }),
      } as never);

      const authed = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${makeAdminToken()}`);

      expect(authed.status).toBe(200);
      expect(authed.body.user.name).toBe('Akshat');
    });
  });

  describe('Posts CRUD & Search', () => {
    it('lists published posts with category and search query filters', async () => {
      const app = createApp();
      const selectMock = vi.fn().mockResolvedValue([
        {
          _id: 'post-1',
          title: 'TypeScript Tips',
          slug: 'typescript-tips',
          category: 'TypeScript',
          published: true,
        },
      ]);
      const limitMock = vi.fn().mockReturnValue({ select: selectMock });
      const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
      const sortMock = vi.fn().mockReturnValue({ skip: skipMock });
      const findSpy = vi
        .spyOn(Post, 'find')
        .mockReturnValue({ sort: sortMock } as never);
      vi.spyOn(Post, 'countDocuments').mockResolvedValue(1);

      const res = await request(app).get('/api/posts?category=TypeScript&q=Tips');

      expect(res.status).toBe(200);
      expect(res.body.total).toBe(1);
      expect(res.body.posts).toHaveLength(1);
      expect(findSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          published: true,
          category: 'TypeScript',
          $or: expect.any(Array),
        })
      );
    });

    it('returns 404 for missing post slug', async () => {
      const app = createApp();
      vi.spyOn(Post, 'findOne').mockResolvedValue(null);

      const res = await request(app).get('/api/posts/missing-slug');
      expect(res.status).toBe(404);
    });

    it('blocks unauthenticated admin post creation', async () => {
      const app = createApp();
      const res = await request(app).post('/api/posts').send({});
      expect(res.status).toBe(401);
    });

    it('creates, updates, and deletes a post for authenticated admin', async () => {
      const app = createApp();
      const token = makeAdminToken();

      vi.spyOn(Post, 'exists').mockResolvedValue(null);
      const createSpy = vi.spyOn(Post, 'create').mockResolvedValue({
        _id: 'post-1',
        title: 'Docker Basics',
        slug: 'docker-basics',
        category: 'DevOps',
        published: true,
      } as never);

      const created = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Docker Basics',
          excerpt: 'Learn how to containerize your MERN stack cleanly.',
          content: 'Full markdown content about Docker multi-stage builds.',
          category: 'DevOps',
          tags: ['docker'],
          published: true,
        });

      expect(created.status).toBe(201);
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({ slug: 'docker-basics' })
      );

      const saveMock = vi.fn().mockResolvedValue(undefined);
      vi.spyOn(Post, 'findById').mockResolvedValue({
        _id: 'post-1',
        title: 'Docker Basics',
        slug: 'docker-basics',
        save: saveMock,
      } as never);

      const updated = await request(app)
        .put('/api/posts/post-1')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Docker Basics Updated', published: false });

      expect(updated.status).toBe(200);
      expect(saveMock).toHaveBeenCalled();

      vi.spyOn(Post, 'findByIdAndDelete').mockResolvedValue({
        _id: 'post-1',
      } as never);

      const deleted = await request(app)
        .delete('/api/posts/post-1')
        .set('Authorization', `Bearer ${token}`);

      expect(deleted.status).toBe(200);
      expect(deleted.body.message).toBe('Post deleted');
    });
  });
});
