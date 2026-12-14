import mongoose from 'mongoose';
import { connectDB } from './config/db';
import { env } from './config/env';
import { Post } from './models/Post';
import { User } from './models/User';

const SAMPLE_POSTS = [
  {
    title: 'Structuring a Production MERN Stack with TypeScript',
    slug: 'structuring-production-mern-typescript',
    excerpt:
      'A clean folder layout and shared conventions for scaling MongoDB, Express, React, and Node.js with strict TypeScript.',
    category: 'MERN' as const,
    tags: ['mern', 'architecture', 'mongodb', 'express'],
    published: true,
    content: `# Structuring a Production MERN Stack with TypeScript

Building with the **MERN** stack is fast, but keeping client and server maintainable requires clear boundaries.

## Separation of Concerns
- \`server/\`: Express routes, Mongoose models, Zod validation, and JWT middleware.
- \`client/\`: React components, typed API client, and page-level views.

\`\`\`ts
export interface ApiResponse<T> {
  data: T;
  message?: string;
}
\`\`\`

Keeping models and validation schemas explicit catches bugs at compile time rather than in production.`,
  },
  {
    title: 'Practical TypeScript Patterns for Express APIs',
    slug: 'practical-typescript-patterns-express-apis',
    excerpt:
      'Use discriminated unions, typed request handlers, and Zod inference to eliminate runtime payload surprises.',
    category: 'TypeScript' as const,
    tags: ['typescript', 'zod', 'express'],
    published: true,
    content: `# Practical TypeScript Patterns for Express APIs

Pairing **Zod** with TypeScript gives you both runtime validation and static types from a single source of truth.

\`\`\`ts
import { z } from 'zod';

const CreatePostSchema = z.object({
  title: z.string().min(3),
  category: z.enum(['MERN', 'TypeScript', 'JavaScript', 'DevOps']),
});

type CreatePostInput = z.infer<typeof CreatePostSchema>;
\`\`\`

This ensures invalid payloads fail early with clean 400 responses.`,
  },
  {
    title: 'Understanding the JavaScript Event Loop and Microtasks',
    slug: 'understanding-javascript-event-loop-microtasks',
    excerpt:
      'How call stacks, Web APIs, macrotasks, and Promise microtasks coordinate async execution in JS.',
    category: 'JavaScript' as const,
    tags: ['javascript', 'async', 'promises'],
    published: true,
    content: `# Understanding the JavaScript Event Loop

JavaScript executes synchronously on a single call stack, yet handles async I/O smoothly using task queues.

## Execution Order
1. Synchronous call stack completes.
2. All queued **microtasks** (\`Promise.then\`, \`queueMicrotask\`) drain completely.
3. The next **macrotask** (\`setTimeout\`, I/O callback) runs.

\`\`\`js
console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');
// Output: 1, 4, 3, 2
\`\`\`
`,
  },
  {
    title: 'Multi-Stage Docker Builds for Node and Vite Apps',
    slug: 'multi-stage-docker-builds-node-vite',
    excerpt:
      'Shrink container images and speed up CI pipelines using multi-stage Dockerfiles and layer caching.',
    category: 'DevOps' as const,
    tags: ['docker', 'devops', 'ci-cd'],
    published: true,
    content: `# Multi-Stage Docker Builds for Node and Vite Apps

Shipping TypeScript build tools into production bloats your containers unnecessarily.

## Why Multi-Stage?
- **Builder stage**: Installs devDependencies and compiles TypeScript / bundles Vite assets.
- **Runtime stage**: Copies only \`dist/\` and production dependencies (or Nginx static files).

\`\`\`dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
\`\`\`

This keeps final images lean, fast to pull, and smaller in attack surface.`,
  },
];

async function seed(): Promise<void> {
  await connectDB();

  const existingAdmin = await User.findOne({ email: env.adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: env.adminName,
      email: env.adminEmail,
      password: env.adminPassword,
      role: 'admin',
    });
    console.log(`Admin user created: ${env.adminEmail}`);
  } else {
    console.log(`Admin user already exists: ${env.adminEmail}`);
  }

  const postCount = await Post.countDocuments();
  if (postCount === 0) {
    await Post.create(SAMPLE_POSTS);
    console.log(`Seeded ${SAMPLE_POSTS.length} sample posts.`);
  } else {
    console.log(`Posts collection already has ${postCount} document(s).`);
  }
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
