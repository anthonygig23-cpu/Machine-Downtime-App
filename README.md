# Downtime Tracker (Production-Ready Next.js + Supabase)

Downtime Tracker is a factory-focused web app to log machine downtime events, review trends, and export filtered reports.

## Project folder structure

```text
.
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (protected)/
│   │   ├── dashboard/page.tsx
│   │   ├── downtime/new/page.tsx
│   │   ├── reports/page.tsx
│   │   └── admin/
│   │       ├── machines/page.tsx
│   │       ├── reasons/page.tsx
│   │       └── users/page.tsx
│   ├── api/export-csv/route.ts
│   ├── globals.css
│   └── layout.tsx
├── components/top-nav.tsx
├── lib/supabase/{client.ts,server.ts}
├── sql/{setup.sql,seed.sql}
├── types/db.ts
└── middleware.ts
```

## Core features included

- Supabase email/password login.
- Roles in `profiles` table: `admin`, `supervisor`, `operator`.
- Machine master data CRUD.
- Downtime event logging with auto duration calculation.
- Dashboard KPIs:
  - Total downtime minutes
  - Downtime by machine
  - Downtime by reason
  - Downtime by shift
  - Top 5 causes
- Reports with filters and CSV export.
- Mobile-friendly forms and large action buttons for factory-floor use.

## Database schema

Implemented in `sql/setup.sql`:

- `profiles` (role + department)
- `machines` (master data)
- `reason_codes` (downtime reasons)
- `downtime_events` (fact table)
- enum types for role/status/shift
- RLS policies for role-based access

## SQL setup script

1. Create a Supabase project.
2. In SQL editor, run:
   - `sql/setup.sql`
   - `sql/seed.sql`
3. Create users in Supabase Auth.
4. Assign admin/supervisor roles by updating `profiles.role`.

## Local setup instructions

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create env file:
   ```bash
   cp .env.example .env.local
   ```
3. Fill Supabase values in `.env.local`.
4. Start dev server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000`.

## Deployment (Vercel)

1. Push repository to GitHub.
2. Import project in Vercel.
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy.

## Seed data

`sql/seed.sql` includes:
- Sample machines
- Required downtime reasons
- Notes for role assignment

