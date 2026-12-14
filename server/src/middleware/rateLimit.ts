import rateLimit from 'express-rate-limit';

export function createLoginRateLimiter(maxAttempts = 10) {
  return rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: maxAttempts,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many login attempts. Please try again after 15 minutes.',
    },
  });
}

export const loginRateLimiter = createLoginRateLimiter();
