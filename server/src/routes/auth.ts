import { RequestHandler, Router } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthRequest, requireAdmin } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { loginRateLimiter } from '../middleware/rateLimit';
import { User } from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import { loginSchema } from '../validation/schemas';

export function createAuthRouter(limiter: RequestHandler = loginRateLimiter): Router {
  const router = Router();

  router.post(
    '/login',
    limiter,
    asyncHandler(async (req, res) => {
      const { email, password } = loginSchema.parse(req.body);

      const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
      if (!user) {
        throw new AppError('Invalid email or password', 401);
      }

      const valid = await user.comparePassword(password);
      if (!valid) {
        throw new AppError('Invalid email or password', 401);
      }

      const token = jwt.sign(
        {
          userId: String(user._id),
          email: user.email,
          role: user.role,
        },
        env.jwtSecret,
        { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] }
      );

      res.json({
        token,
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    })
  );

  router.get(
    '/me',
    requireAdmin,
    asyncHandler(async (req: AuthRequest, res) => {
      const user = await User.findById(req.user?.userId).select('name email role');
      if (!user) {
        throw new AppError('User not found', 404);
      }
      res.json({
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    })
  );

  return router;
}
