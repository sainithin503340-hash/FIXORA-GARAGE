# Vahana Raksha — Garage app

The garage-staff portal, as its own standalone app — separate from the
customer app, deployed separately, sharing one Supabase backend.

## Run it

```bash
npm install
npm run dev
```

You'll need a connected Supabase backend first — see
[`GARAGE_SETUP.md`](./GARAGE_SETUP.md). Unlike the customer app, there's no
local demo mode here; this is a real staff tool.

## What's in this app vs. the customer app

This is a **trimmed, separate codebase** — it only includes what garage
staff need:

- Sign in (Google / email+password / phone OTP) — same auth as every other
  portal, because it's the same Supabase project
- **Request queue** — approve/decline pending bookings
- **My bookings** — track and advance active jobs, capture pickup/drop-off
  condition reports (with real photo/signature upload to Supabase Storage —
  this app actually persists them, further along than the combined prototype)

It does **not** include: the booking flow, cart, parts catalog, insurance,
or fleet management — those live in the customer and business apps.

## Folder structure

```
src/
  data/theme.js        Design tokens (colors, fonts) — same visual language as the customer app
  data/mockData.js       Just STAGES — this app has no other mock data, it's real-backend-only

  components/
    LoginScreen.jsx       Same login screen as every portal
    NavBar.jsx              Garage-only nav: Request queue / My bookings / Sign out
    JobCard.jsx               Tracking card with stage timeline + condition reports
    ConditionReportForm.jsx    4-step inspection wizard (zones, checklist, photos, signature)
    ConditionReportSummary.jsx  Read-only display of a captured report
    CarZoneDiagram.jsx           Tappable top-down vehicle diagram
    SignaturePad.jsx               Canvas signature capture
    CarArt.jsx / BikeArt.jsx         Illustrations, reused on the login screen
    Shared.jsx                        StampBadge, EmptyState

  tabs/
    QueueTab.jsx    Pending bookings — approve (claims for your garage) / decline
    BookingsTab.jsx   Active bookings assigned to your garage

  lib/
    supabaseClient.js   Connection setup — always required, no demo-mode fallback
    api.js                Every Supabase call this app makes

  App.jsx    Auth, role verification (must be `garage_staff` or you're shown
             an Access Denied screen), and the two-tab dashboard
```

## Why a separate app instead of one role-switching app

Three real advantages, worth the extra repo:
1. **Smaller bundle** — garage staff never download the customer booking
   flow, cart, or parts catalog code they'll never use.
2. **Cleaner security boundary** — there's no "hidden tab" for the customer
   flow sitting in this app's bundle at all; it's simply not there to find,
   on top of the database-level Row Level Security that would block it
   anyway.
3. **Independent deploys** — you can ship a garage-app fix without touching
   or redeploying the customer app.

The cost: shared pieces (theme, login screen, condition report components)
are duplicated across apps rather than imported from one place. Fine at
this scale; if you outgrow it, that's what a shared internal package
(monorepo + workspace, or a published private npm package) is for.
