# Akshat's Tech Blog (MERN + TypeScript)

A full-stack tech blog built with **MongoDB, Express, React, Node.js, and TypeScript**, featuring Markdown articles with syntax highlighting, category pages (`MERN`, `TypeScript`, `JavaScript`, `DevOps`), search, and a JWT-protected admin dashboard.

---

## Project Structure

- `client/` — React, Vite, TypeScript, Tailwind CSS
- `server/` — Node.js, Express, TypeScript, Mongoose, Zod, JWT auth & rate limiting

---

## Local Development (Without Docker)

### 1. Configure Environment Variables
Copy the example env files:
- `server/.env.example` -> `server/.env` (set `MONGO_URI` to local MongoDB or a MongoDB Atlas connection string, plus `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`).
- `client/.env.example` -> `client/.env` (leave `VITE_API_URL` empty locally so Vite proxies `/api` to `http://localhost:5000`).

### 2. Install, Seed & Run (Single Command)
From the project root:
```bash
npm run install:all
npm run seed
npm run dev
```

Or run `server/` and `client/` separately if preferred. Open `http://localhost:5173`. Admin login is at `http://localhost:5173/admin/login`.

---

## Cloud Deployment (MongoDB Atlas + Render + Vercel)

You do **not** need Docker to deploy this app. Follow these three steps:

### Step 1: Database on MongoDB Atlas
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, allow access from Render (or `0.0.0.0/0` for dynamic Render IPs).
4. Copy the connection string (`mongodb+srv://...`) as your `MONGO_URI`.

### Step 2: Backend Server on Render
1. Push this repository to GitHub.
2. In [Render](https://render.com), create a **New Web Service** (or use `render.yaml` Blueprint) pointing to your repo:
   - **Root Directory:** `server`
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add Environment Variables:
   - `NODE_ENV` = `production`
   - `MONGO_URI` = your Atlas connection string
   - `JWT_SECRET` = a long random secret
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = your Vercel URL (e.g. `https://akshat-blog.vercel.app`, no trailing slash needed)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`
4. After the first deploy, seed the admin user and sample posts by running `npm run seed` once (from the Render Shell or locally with `MONGO_URI` pointing to Atlas).

### Step 3: Frontend Client on Vercel
1. In [Vercel](https://vercel.com), import the same GitHub repository:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
2. Add Environment Variable:
   - `VITE_API_URL` = your Render server URL (e.g. `https://akshat-blog-server.onrender.com`)
3. Deploy. [client/vercel.json](client/vercel.json) rewrites all routes to `/index.html` so refreshing pages like `/post/...` or `/admin` works cleanly.
4. Make sure `CLIENT_URL` on Render matches your final Vercel URL so CORS allows requests from your frontend.
