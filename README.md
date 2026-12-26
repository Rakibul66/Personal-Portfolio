# MD. Rakibul Hasan — Portfolio & CMS Studio

A full-stack personal portfolio and CMS admin studio built with **React 18**, **TypeScript**, **Tailwind CSS**, **NestJS 10**, **Prisma ORM**, and **PostgreSQL**.

---

## Live Architecture & Where It Is Deployed

| Layer | Platform | Details |
| :--- | :--- | :--- |
| **Frontend** | **Vercel** | React + Vite SPA (`vercel.json` handles client-side route rewrites) |
| **Backend API** | **Render** | NestJS REST API (`server/` root directory, Node runtime, `render.yaml`) |
| **Database** | **Neon.tech** | Serverless PostgreSQL connected via Prisma ORM (`DATABASE_URL`) |
| **Media Storage / CDN** | **Cloudinary** | Stores uploaded images, videos, certificates, and CV PDFs |

```text
Frontend (Vercel)  ──►  Backend API (Render)  ──►  PostgreSQL (Neon.tech)
                              │
                              └──►  Media CDN (Cloudinary)
```

---

## Tech Stack

### Frontend (`/`)
- **Framework**: React 18, TypeScript, Vite 5
- **Routing**: React Router DOM 7
- **Styling**: Tailwind CSS 3, PostCSS, custom CSS orbital wheel animations
- **Icons & UI**: Lucide React, Radix UI (`dialog`, `tooltip`), Framer Motion, Swiper
- **Testing**: Bun Test (`src/services/api.test.ts`)

### Backend (`/server`)
- **Framework**: NestJS 10, TypeScript
- **ORM & Database**: Prisma ORM 5, PostgreSQL (Neon.tech)
- **Authentication**: Passport JWT, `bcrypt` password hashing
- **Validation & Security**: `class-validator`, `class-transformer`, `@nestjs/throttler`
- **File Uploads**: Multer memory storage + `cloudinary` + `streamifier`

---

## Pages & Features

### Public Routes
- **`/` (Home)** — Minimalist overview with Header, Executive Hero & Career Proof, and Career Arc timeline.
- **`/projects` (Projects)** — Filterable project showcase:
  - Dual filter pills with live counts: **Type** (`All`, `App`, `Web`, `Both`) and **Made For** (`All`, `Client`, `Office`, `Personal`).
  - Priority-based sorting (`order`, `1 = Top`).
  - Shows **max 10 cards initially**; an animated **See more** button with bouncing arrow reveals the rest on click.
  - Cards display cover image, type & scope badges, year, problem solved / summary, key features preview, and tech tags.
- **`/projects/:id`** — Dedicated project detail page with full overview, media, technologies, and external links.
- **`/career` / `/resume` (Career)** — Clean career profile with `Download PDF` button, Experience timeline, Skills, Education, and Certifications & Achievements.
- **`/achievements` (Achievements)** — 3-column image card grid featuring framed certificate/press image preview, title, issuer, short description, bottom-left date, bottom-right **`VERIFY ↗`** link, category filter pills, and lightbox detail modal.
- **`/ventures` (Ventures)** — In-house ventures and digital products.
- **`/contact` (Contact)** — Animated circular orbital wheel centered around your profile image with 6 upright orbiting icons: **WhatsApp**, **Phone**, **Email**, **LinkedIn**, **GitHub**, and **CodeCanyon**. Pauses on hover/focus with copy & open-link controls.

### Admin Control Studio (`/admin`)
- Protected by JWT authentication (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).
- **Projects**: Add/edit with Project Type (`App`/`Web`/`Both`), Scope (`Client`/`Office`/`Personal`), Priority (`1 = Top`), Tech Selector, Problem Solved, Key Features (one per line), cover image upload/URL, and links.
- **Achievements**: 3-column card list + form with **Live Card Preview** (image upload/URL, title, issuer, short description, date, verify URL, optional category & credential ID).
- **Profile & Contact Wheel Links**: Dedicated inputs for all 6 Contact Wheel channels (WhatsApp, Phone Number, Email Address, LinkedIn URL, GitHub URL, CodeCanyon URL), avatar, intro video, and CV upload.
- **Other Modules**: Hero/Stats/Site Config, Career Arc, Education, Skills Matrix, In-House Ventures, Client Reviews, Hobbies, and Inquiries Inbox.

---

## Local Development

### Prerequisites
- Node.js v18+ (and `npm`)
- Optional: `bun` (for running unit tests)

### 1. Backend (`/server`)
```bash
cd server
npm install
```

Create `server/.env`:
```env
DATABASE_URL="postgresql://<user>:<password>@<neon-host>/<db>?sslmode=require"
JWT_SECRET="your-secure-random-jwt-secret"
PORT=4000
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="your-strong-password"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

Push the Prisma schema and start the dev server:
```bash
npx prisma generate
npx prisma db push
npm run start:dev
```
API runs at `http://localhost:4000`.

### 2. Frontend (root)
```bash
npm install
```

Create `.env` in the root (optional for local preview mode):
```env
VITE_API_URL="http://localhost:4000"
```

Start the frontend:
```bash
npm run dev
```
App runs at `http://localhost:3000`.

### 3. Build & Verify
```bash
# Frontend
npx tsc --noEmit
npm run build
bun test src/services/api.test.ts

# Backend
cd server && npm run build
```

---

## Deployment Guide

### 1. Backend on Render
Configured via [`render.yaml`](./render.yaml) / [`server/render.yaml`](./server/render.yaml):
1. Create a **New Web Service** on [Render](https://render.com) connected to this GitHub repository.
2. Settings:
   - **Root Directory**: `server`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npx prisma generate && npm run build`
   - **Start Command**: `node dist/src/main`
3. Set Environment Variables: `NODE_ENV=production`, `PORT=10000`, `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and Cloudinary credentials.
4. After schema updates, run `npx prisma db push` against your production `DATABASE_URL` so new columns (`codecanyonUrl`, `projectType`, `scope`, `problemSolved`, `features`) are synced.

### 2. Frontend on Vercel
Configured via [`vercel.json`](./vercel.json) (SPA fallback rewrite):
1. Import the repository on [Vercel](https://vercel.com).
2. Add Environment Variable:
   - **`VITE_API_URL`** = your Render backend URL (e.g. `https://rakibulhr-api.onrender.com`)
3. Deploy.

---

## REST API Reference

Full request/response documentation is available in [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Health check & route index |
| `POST` | `/auth/login` | Public | Admin login (returns JWT) |
| `GET` | `/profile` | Public | Profile & Contact Wheel links |
| `PATCH` | `/profile` | Admin | Update profile & contact links |
| `GET` | `/projects` | Public | List projects |
| `POST` | `/projects` | Admin | Create project |
| `PATCH` | `/projects/:id` | Admin | Update project |
| `DELETE` | `/projects/:id` | Admin | Delete project |
| `GET` | `/achievements` | Public | List achievements & certificates |
| `POST` | `/achievements` | Admin | Create achievement card |
| `PATCH` | `/achievements/:id` | Admin | Update achievement card |
| `DELETE` | `/achievements/:id` | Admin | Delete achievement card |
| `GET` | `/ventures` | Public | List in-house ventures |
| `POST` | `/upload` | Admin | Upload media/CV to Cloudinary |
| `POST` | `/messages` | Public | Submit inquiry message |
| `GET` | `/messages` | Admin | View inbox inquiries |

---

## SEO & Config
- Meta tags, Open Graph, and Twitter cards are configured in [`index.html`](./index.html).
- `public/robots.txt` and `public/sitemap.xml` are included for search indexing.
