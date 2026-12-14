import cors from 'cors';
import express, { Express, Request, RequestHandler, Response } from 'express';
import helmet from 'helmet';
import { connectDB } from './config/db';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { loginRateLimiter } from './middleware/rateLimit';
import { createAuthRouter } from './routes/auth';
import { adminPostsRouter, postsRouter } from './routes/posts';

export interface AppOptions {
  loginLimiter?: RequestHandler;
}

export function createApp(options: AppOptions = {}): Express {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: [env.clientUrl],
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', createAuthRouter(options.loginLimiter ?? loginRateLimiter));
  app.use('/api/posts', postsRouter);
  app.use('/api/admin/posts', adminPostsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

if (require.main === module) {
  const app = createApp();
  connectDB()
    .then(() => {
      app.listen(env.port, () => {
        console.log(`Server listening on http://localhost:${env.port}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}
