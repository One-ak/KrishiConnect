# KrishiConnect Deployment

## Hostinger Node.js Hosting

Use Hostinger Node.js hosting or a VPS plan. A plain static/shared-hosting upload will not run this app because it uses Next.js server rendering, server actions, and Supabase SSR cookies.

### Build Settings

- Node.js version: `22`
- Install command: `npm ci`
- Build command: `npm run build`
- Start command: `npm run start`
- App port: use Hostinger's provided `PORT` environment variable. The start script binds to `0.0.0.0`.

### Environment Variables

Set these in Hostinger before the production build:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
NEXT_PUBLIC_SITE_URL=https://your-domain.com
NEXT_PUBLIC_ENABLE_DEMO_MODE=false
```

Optional:

```env
NEXT_PUBLIC_LOCATION_API_BASE=
```

Never add `SUPABASE_SERVICE_ROLE_KEY` as a `NEXT_PUBLIC_` variable.

### Supabase Production Checklist

1. In Supabase Auth URL settings, set:
   - Site URL: `https://your-domain.com`
   - Redirect URL: `https://your-domain.com/auth/callback`
2. Run `supabase/schema.sql` for a fresh database.
3. For an existing database, run `supabase/security-hardening-migration.sql` once in the Supabase SQL editor.
4. Set the Aadhaar encryption secret before collecting Aadhaar numbers:

```sql
alter database postgres set app.aadhaar_secret = 'replace-with-a-strong-secret';
```

5. Restart the Supabase project or reconnect sessions after changing database settings.

### Pre-Deploy Verification

Run these locally before pushing:

```bash
npm ci
npm run typecheck
npm run lint
npm run build
```

`npm audit` should report `0 vulnerabilities`.
