# Vahana Raksha — Garage app: setup

This is the **garage staff** app — a separate codebase from the customer
app, deployed separately, but pointing at the **same Supabase backend**.
That's the whole trick to running multiple portals as separate apps: one
shared database, each app only knows how to talk to the parts of it that
role needs.

Unlike the customer app, this one has **no local demo mode** — it's a real
staff tool, so it always needs a real backend connected. If `.env` isn't
set, it just shows a "backend not configured" screen instead of a fake demo.

## If you've already set up Supabase for the customer app

You're most of the way there — **skip to step 3**. The database, schema,
and auth providers are shared; you don't run the schema twice.

## If this is your first app connecting to this Supabase project

## 1. Run the schema (skip if already done)

1. Supabase dashboard → **SQL Editor → New query**.
2. Paste all of [`supabase/schema.sql`](./supabase/schema.sql) → **Run**.

This creates every table used across all four portals, including
`garage_staff` (the link table between a staff account and the garage they
work for) and the Row Level Security that scopes what garage staff can see.

## 2. Deploy the invite-garage-staff Edge Function (skip if already done)

Garage staff accounts are never self-serve — they're created by an Admin
through the Admin portal, which calls this function. See the comments in
[`supabase/functions/invite-garage-staff/index.ts`](./supabase/functions/invite-garage-staff/index.ts)
for why this has to be server-side.

```bash
supabase login
supabase link --project-ref YOUR-PROJECT-REF
supabase functions deploy invite-garage-staff
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## 3. Connect this app to your Supabase project

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Fill in the same values you used for the customer app (Supabase dashboard
   → Project Settings → API → Project URL and anon public key):
   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
3. `npm install && npm run dev`

## 4. Get yourself a garage_staff account to test with

You can't sign up as garage staff — that's enforced by the database, not
just hidden in the UI (see the Access Denied screen you'll get otherwise).
Two ways to get a test account:

**Option A — through the Admin app** (recommended, tests the real flow):
Run the Admin app, sign in with an account you've manually promoted to
`admin` in Table Editor, and invite yourself (a different email) as garage
staff from the Admin → Staff screen.

**Option B — by hand, for a quick local test:**
1. Sign in through this Garage app once with any account — you'll land on
   the "This account isn't garage staff" screen. That's expected — signing
   in still creates your `profiles` row.
2. In Supabase → **Table Editor → profiles**, find that row, change `role`
   to `garage_staff`.
3. In **Table Editor → garage_staff**, insert a row: `profile_id` = your
   user's id, `garage_id` = the seeded garage's id (check the `garages`
   table).
4. Refresh the app — you're in.

## What this app does

- **Request queue** — every pending booking platform-wide (not yet claimed
  by any garage) shows here. Approving assigns a real pickup agent and
  claims it for your garage (`garage_id` gets set on the booking).
- **My bookings** — active jobs claimed by your garage. Advance stages, and
  capture pickup/drop-off condition reports — these are saved for real here
  (photos uploaded to Supabase Storage, signature included, everything
  persisted to `condition_reports`), which is a step ahead of the combined
  prototype, where reports only lived in local state.

## Known simplification

If a staff member is assigned to more than one garage, approving a booking
currently claims it under the *first* garage in their list
(`fetchMyGarageIds()` in `src/lib/api.js`). Fine for a single-garage pilot;
worth adding a garage picker once staff manage multiple locations.
