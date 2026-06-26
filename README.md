# KrishiConnect

KrishiConnect is a modern farmer data collection and management platform for agricultural field agents and administrators. It is built with Next.js 15, React, TypeScript, Tailwind CSS, ShadCN-style components, Supabase Auth, Supabase Storage, and PostgreSQL RLS.

## Features

- Supabase Auth login, signup, forgot password, session persistence, and role-aware navigation.
- Admin dashboard with farmer, village, district, agent, crop, state, and irrigation analytics.
- Field agent dashboard focused on today’s captures, visits, offline sync, and pending uploads.
- Eight-step farmer registration form with Zod validation, React Hook Form, dependent State -> District -> Tehsil -> Village selects, automatic pincode fill, GPS capture, camera upload, image compression, and duplicate warnings.
- English/Hindi language toggle for the application shell and farmer registration workflow.
- Offline-first queue using local storage, draft autosave, and automatic sync when connectivity returns.
- Farmer profile pages with full details, QR code, file gallery, map preview, crop/problem history, and audit timeline.
- Search, filters, CSV export, Excel export, and PDF reports.
- PWA manifest and service worker for installable mobile usage.
- Supabase schema with RLS policies, private storage bucket policies, encrypted Aadhaar storage via `pgcrypto`, audit logs, and indexes for scale.

## Folder Structure

```text
src/app/                 Next.js App Router pages and layouts
src/components/ui/       ShadCN-style reusable UI primitives
src/components/dashboard Dashboard cards, charts, and tables
src/components/farmers   Farmer form, directory, profile helpers, uploads
src/components/layout    Authenticated app shell
src/components/providers React Query, theme, toast, offline sync providers
src/lib/supabase         Browser, server, and middleware Supabase clients
src/lib/data             Region options and demo data
src/lib/offline          Local offline queue and draft cache
src/lib/validations      Zod schemas
supabase/schema.sql      PostgreSQL schema, functions, RLS, storage policies
supabase/seed.sql        Sample farmer seed data template
supabase/location-master-seed.sql  India state/district/tehsil/village seed rows
public/manifest.json     PWA manifest
public/sw.js             Service worker
```

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment file:

```bash
cp .env.example .env.local
```

3. Add Supabase project values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_ENABLE_DEMO_MODE=false
```

Use `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead of `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` only if your Supabase project still uses legacy anon keys. Do not expose the service-role key with `NEXT_PUBLIC_`.

4. Run the app:

```bash
npm run dev
```

Open `http://localhost:3000`. If another app already uses port `3000`, run `npm run dev -- --port 3001` and set `NEXT_PUBLIC_SITE_URL=http://localhost:3001`.

## Supabase Integration

1. Create a Supabase project.
2. Open the Supabase SQL editor.
3. Run `supabase/schema.sql`.
4. If this project already had an older schema applied, run `supabase/security-hardening-migration.sql` once in the SQL editor.
5. Run `supabase/location-district-master-seed.sql` to preload all 36 India states/union territories and 785 City/District options.
6. Run `supabase/location-master-seed.sql` for representative tehsil/village rows, or import a full village CSV with `npm run locations:import -- /path/to/lgd-villages.csv`.
7. In Auth settings, set Site URL to your local or Vercel URL.
8. Create users through the app signup flow. The `private.handle_new_user` trigger creates rows in `public.users`.
9. Optional: update `supabase/seed.sql` with real `auth.users.id` values and run it for sample farmer data.

The schema uses private security-definer helper functions for role checks, table-level RLS for all exposed tables, and private storage policies for farmer documents. Aadhaar is encrypted with `pgcrypto` in `public.create_farmer_secure`.

For production, set a real PostgreSQL setting for Aadhaar encryption before collecting Aadhaar numbers. The secure farmer RPC now fails closed when this is missing:

```sql
alter database postgres set app.aadhaar_secret = 'replace-with-a-strong-secret';
```

## Vercel Deployment

1. Push this repository to GitHub.
2. Import the project in Vercel.
3. Set environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app`
4. Deploy.
5. In Supabase Auth URL settings, add the Vercel domain as Site URL and Redirect URL:
   - `https://your-domain.vercel.app/auth/callback`

## Netlify Deployment

1. Push this repository to GitHub.
2. Import the project in Netlify.
3. Use the included `netlify.toml`; Netlify should build with `npm run build` and publish `.next`.
4. Add these environment variables in **Site configuration -> Environment variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_SITE_URL=https://your-netlify-site.netlify.app`
   - `NEXT_PUBLIC_ENABLE_DEMO_MODE=false`
5. If you use a legacy Supabase anon key, set `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead of `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
6. In Supabase Auth URL settings, set:
   - Site URL: `https://your-netlify-site.netlify.app`
   - Redirect URL: `https://your-netlify-site.netlify.app/auth/callback`

If Netlify shows a Supabase configuration message on the login page, the deployment is missing the Supabase URL/key variables or it was not redeployed after adding them.

## Hostinger Deployment

Use Hostinger Node.js hosting or VPS hosting for this app. See `DEPLOYMENT.md` for the Node version, build/start commands, required environment variables, and Supabase production checklist.

## Verification

```bash
npm run typecheck
npm run build
```

## Documentation References Used

- [Supabase SSR client setup](https://supabase.com/docs/guides/auth/server-side/creating-a-client)
- [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control)
- [Supabase changelog](https://supabase.com/changelog)
