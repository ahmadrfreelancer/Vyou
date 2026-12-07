# vYou — Avatar-Based Freelance Marketplace

**Your Skills. Your Identity. Your Digital Presence.**

vYou is a full-stack MERN freelance marketplace built around an original, customizable SVG avatar identity system, 15-minute skill assessments across 7 categories, portfolio/service showcases, verified project contracts, deliverables, messaging, and admin moderation.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, Lucide React, Motion
- **Backend:** Node.js, Express, MongoDB / Mongoose (with automatic local `.data/vyou-db.json` fallback when `MONGODB_URI` is unset), JWT HTTP-only cookies, `bcryptjs`, Multer, `@vercel/blob`
- **Tests:** `tsx --test` (`node:test`)

---

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set values as needed.
   - If `MONGODB_URI` is omitted in development, vYou persists state locally to `.data/vyou-db.json` and auto-seeds demo data.
   - If `BLOB_READ_WRITE_TOKEN` is omitted, uploaded portfolio assets save to `/uploads`.
3. Seed or reset the database:
   ```bash
   npm run seed
   ```
4. Start the full-stack dev server on port 3000:
   ```bash
   npm run dev
   ```
5. Run unit tests and typechecking:
   ```bash
   npm test
   npm run lint
   npm run build
   ```

---

## Full-Stack Deployment Architecture (Vercel + MongoDB Atlas + Vercel Blob)

Both the React + Vite frontend and the Express backend run under the same Vercel domain (e.g. `https://vyou-three.vercel.app`) via `vercel.json` and `api/index.ts`.

### 1. MongoDB Atlas (M0 Free Tier)
- Create an M0 Sandbox cluster (`512 MB` storage).
- Create a database user, allow network access (`0.0.0.0/0` for serverless functions), and copy the connection string into `MONGODB_URI`.
- Seed a fresh database once from your terminal using your Atlas connection string:
  ```bash
  NODE_ENV=production MONGODB_URI="..." ADMIN_SEED_PASSWORD="..." SEED_DEMO_PASSWORD="..." npm run seed
  ```

### 2. Vercel Blob (Free Tier)
- Create a Blob Store in Vercel and attach/copy `BLOB_READ_WRITE_TOKEN` into your Vercel project environment variables.
- Portfolio uploads enforce 10 MB max file rules in application policy, 20 items per freelancer, and a 510 MB global MVP budget (`JPG`, `JPEG`, `PNG`, `WebP`, `PDF`).
- **Vercel Hobby limit note:** Vercel Hobby Serverless Functions enforce a hard 4.5 MB request body limit for server-proxied multipart uploads.

### 3. Vercel Hobby (Frontend + Serverless API)
- Connect this GitHub repository to Vercel (`framework: vite`, build command `npm run build`, output directory `dist`).
- `vercel.json` routes `/api/*` requests to `api/index.ts` (Express) and all other routes to `/index.html` (React Router SPA).
- Configure `MONGODB_URI`, `JWT_SECRET`, `BLOB_READ_WRITE_TOKEN`, and optionally `CLIENT_ORIGIN` in Vercel Project Settings -> Environment Variables.
- Leave `VITE_API_URL` unset (or `/api/v1`) so frontend and backend share the exact same Vercel origin and HTTP-only session cookies.
- **Important Hobby tier note:** Vercel Hobby is strictly for personal, non-commercial projects. Commercial marketplace operation requires upgrading to Vercel Pro.

---

## Security & Role Setup

- Public registration supports **Freelancer** and **Client** roles only.
- Production mode strictly requires `MONGODB_URI`, `JWT_SECRET`, and `BLOB_READ_WRITE_TOKEN` (no silent local JSON or ephemeral secret fallbacks).
- Authentication uses `HttpOnly`, `SameSite` cookies with CSRF origin validation on mutations, per-route rate limiting, and server-side ownership/RBAC checks.
