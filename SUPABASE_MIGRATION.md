# PlacementPilot AI — Supabase PostgreSQL Migration Guide

## 1. Database Architecture

- **Target Provider:** Supabase PostgreSQL (Free Tier, INR 0)
- **Project Reference:** `lcrryzzzjojossvvglce`
- **Region:** `eu-west-1`
- **Database Name:** `postgres`
- **ORM:** Prisma ORM `7.9.1` (`prisma` + `@prisma/client`)
- **Runtime Driver & Adapter:** `pg` + `@prisma/adapter-pg` (`7.9.1`)

### Connection Strategy (Serverless + Migrations)

| Purpose | Variable | Pooler | Port | Notes |
| --- | --- | --- | --- | --- |
| Application Runtime (Vercel / Next.js) | `DATABASE_URL` | Transaction Pooler | `6543` | Append `?pgbouncer=true` |
| Schema Migrations (`prisma migrate`) | `DIRECT_URL` | Session Pooler | `5432` | Used by `prisma.config.ts` |

---

## 2. Prisma 7 Configuration

### `prisma.config.ts`
- Uses `process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? ""` so Prisma CLI migration commands (`prisma migrate deploy`, `prisma migrate status`) automatically route through the Session Pooler (`DIRECT_URL`) when configured, while falling back to `DATABASE_URL` if `DIRECT_URL` is absent.
- Migration files are stored in `prisma/migrations/`.

### `src/db/client.ts`
- Centralizes the `PrismaClient` singleton on `globalThis` for both Next.js dev hot-reloading and warm Vercel serverless invocations.
- Uses `pg.Pool` wrapped in `PrismaPg` (`@prisma/adapter-pg`).
- Limits pool size (`max: 3` in production via `DB_POOL_SIZE`, `2` in development) to stay within Supabase Free Tier connection limits.
- Enables TLS (`ssl: { rejectUnauthorized: false }`) for remote hosts while allowing non-SSL local connections (`localhost` / `127.0.0.1` or `sslmode=disable`).

---

## 3. Environment Variables

Never commit `.env`, `.env.local`, or database passwords to Git, and never expose database URLs in `NEXT_PUBLIC_*` variables.

### Local `.env` & Vercel Environment Variables

```env
# Runtime Transaction Pooler (port 6543)
DATABASE_URL="postgresql://postgres.lcrryzzzjojossvvglce:<PASSWORD>@aws-1-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true"

# Migration Session Pooler (port 5432)
DIRECT_URL="postgresql://postgres.lcrryzzzjojossvvglce:<PASSWORD>@aws-1-eu-west-1.pooler.supabase.com:5432/postgres"
```

---

## 4. Migration & Verification Commands

After setting `DATABASE_URL` and `DIRECT_URL` in `.env`:

1. **Apply the baseline PostgreSQL migration to Supabase:**
   ```bash
   npx prisma migrate deploy
   ```
2. **Verify migration status:**
   ```bash
   npx prisma migrate status
   ```
3. **Verify database connectivity:**
   ```bash
   npx tsx scripts/test-db.ts
   ```
4. **Optional — Seed reference data (ONLY if desired; creates mock users):**
   ```bash
   npx prisma db seed
   ```
   > **Warning:** `prisma/seed.ts` deletes existing `profileSkill`, `profile`, `user`, and `skill` rows and inserts mock users (`john.doe@university.edu`, `jane.smith@corporation.com`, `admin@placementpilot.ai`). Do **not** run it on a live production database with real users.

---

## 5. Vercel Deployment Checklist

1. Open **Vercel Dashboard -> Project Settings -> Environment Variables**.
2. Update `DATABASE_URL` to the Supabase Transaction Pooler URL (port `6543`, `?pgbouncer=true`).
3. Add `DIRECT_URL` set to the Supabase Session Pooler URL (port `5432`).
4. Ensure `NEXT_PUBLIC_FIREBASE_*` and `NEXTAUTH_*` variables remain intact.
5. Trigger a fresh production deployment (build command: `npm run build`, which runs `prisma generate && next build`).
6. Verify `/api/test-db`, login, `/api/auth/sync`, and dashboard pages in production.

---

## 6. Known Limitations & Recovery

- **Supabase Free Tier:** Pauses after 7 days of inactivity and has strict connection limits. Keep `DB_POOL_SIZE` low (`3` default).
- **Transaction Pooler (`6543`):** Does not support session-level prepared statements or advisory locks; always use `DIRECT_URL` (`5432`) for `prisma migrate` operations.
- **Recovery:** Because `prisma/migrations/0001_init/migration.sql` is a clean baseline for an empty database, if a partial migration fails on an empty target, inspect `_prisma_migrations` in Supabase SQL Editor before re-running `npx prisma migrate deploy`. Never run `prisma migrate reset` on production.
