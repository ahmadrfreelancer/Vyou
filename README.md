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

## Zero-Cost Deployment Architecture

### 1. MongoDB Atlas (M0 Free Tier)
- Create an M0 Sandbox cluster (`512 MB` storage).
- Create a database user, allow access from your backend host, and copy the connection string into `MONGODB_URI`.
- Run the seed script once against production (`ADMIN_SEED_PASSWORD=... SEED_DEMO_DATA=false npm run seed`) to initialize categories, skills, 70 assessment questions, 5 level rules, and your admin account.

### 2. Vercel Blob (Free Tier)
- Create a Blob Store in Vercel and copy `BLOB_READ_WRITE_TOKEN` into your backend environment variables.
- Portfolio uploads enforce 10 MB per file, max 20 items per freelancer, and a 510 MB global MVP budget (`JPG`, `JPEG`, `PNG`, `WebP`, `PDF`).

### 3. Render Free Web Service (Backend API)
- Connect this repository to Render using `render.yaml` (`plan: free`).
- Configure `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN` (your Vercel frontend URL), and `BLOB_READ_WRITE_TOKEN`.
- **Cold-start note:** Render Free Web Services sleep after 15 minutes of inactivity and take ~30–50 seconds on the first request. Health checks run against `GET /api/v1/health`.

### 4. Vercel Hobby (Frontend SPA)
- Deploy the frontend to Vercel using `vercel.json` (Vite output in `dist/` with SPA fallback rewrites).
- Set `VITE_API_URL` to `https://<your-render-service>.onrender.com/api/v1` (or serve full-stack from one Node origin).
- **Important Hobby tier note:** Vercel Hobby is strictly for personal, non-commercial projects. Commercial marketplace operation requires upgrading to Vercel Pro.

---

## Security & Role Setup

- Public registration supports **Freelancer** and **Client** roles only.
- Admin accounts are created via `ADMIN_SEED_PASSWORD` during seeding or promoted privately via `ADMIN_BOOTSTRAP_KEY`.
- Authentication uses `HttpOnly`, `SameSite` cookies with CSRF origin validation on mutations, per-route rate limiting, and server-side ownership/RBAC checks.
