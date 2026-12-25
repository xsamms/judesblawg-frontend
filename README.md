# Judesblawg — The Modern Advocate

Modern editorial legal blog built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **TanStack Query**, **Zod**, **Prisma ORM 7 (Supabase PostgreSQL)**, and **Cloudinary**.

## Local Development

```bash
npm install
cp .env.example .env.local
npx prisma generate
npm run dev
```

Without `DATABASE_URL` or Cloudinary credentials set, the app runs seamlessly using curated seed publications and preview-mode newsletter handling.

## Supabase PostgreSQL + Prisma Setup

1. Create a Supabase project and copy your connection strings from **Project Settings → Database → Connect**:
   - `DATABASE_URL` — Transaction Pooler URI (port `6543`, `?pgbouncer=true&sslmode=require`)
   - `DIRECT_URL` — Direct or Session Pooler URI (port `5432`, `?sslmode=require`)
2. Put both values in `.env.local` (and Vercel Project Settings → Environment Variables).
3. Push the schema and seed the initial legal briefs:

```bash
npx prisma migrate dev --name init
npx prisma db seed
```

4. Run `npm run db:studio` (`npx prisma studio`) anytime to inspect data.

## Cloudinary Setup (Images & Videos)

1. Add `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and `CLOUDINARY_UPLOAD_FOLDER` to `.env.local` and Vercel.
2. Use `POST /api/media/signature` to obtain signed upload parameters for direct image or video uploads without exposing your API secret.
3. Render assets with `<CloudinaryMedia publicId="..." mediaType="image" | "video" />`.

## Architecture

- `prisma/` — `schema.prisma` & `seed.ts` (configured by `prisma.config.ts`)
- `src/generated/prisma/` — Generated Prisma 7 TypeScript client
- `src/app/` — Next.js App Router pages (`/`, `/archives`, `/category/[slug]`, `/articles/[slug]`, `/subscribe`, `/legal/[slug]`) and Zod-validated API routes
- `src/components/` — Modular UI components (`layout/`, `home/`, `archives/`, `search/`, `newsletter/`, `media/`, `ui/`)
- `src/config/` — Site metadata, navigation links, and Zod environment validation
- `src/schemas/` — Zod domain, query, newsletter, and media schemas
- `src/services/` — Server-only Prisma services with automatic seed fallback
- `src/lib/` — Prisma singleton (`@prisma/adapter-pg`), Cloudinary URL builder/signer, formatters, utilities
- `src/hooks/` & `src/providers/` — TanStack Query provider and client query/mutation hooks

## Verification

```bash
npx prisma generate
npx tsc --noEmit
npm run lint
npm run build
```
