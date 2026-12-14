import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/akshat-blog',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  adminEmail: process.env.ADMIN_EMAIL || 'admin@akshatblog.dev',
  adminPassword: process.env.ADMIN_PASSWORD || 'changeme123',
  adminName: process.env.ADMIN_NAME || 'Akshat',
};
