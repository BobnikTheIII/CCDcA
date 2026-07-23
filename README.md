# CCDcA — Club Attendance & Meeting Management

An admin dashboard for a **student science club** (*koło naukowe*) to run
meetings and track member attendance, tightly integrated with **Discord**. Admins
create meetings, the app generates a **QR code** members scan to check in, and the
same action can spin up a matching **Discord scheduled event**. Attendance rolls up
into per-member statistics and exportable reports.

> The application UI is in Polish.

## Features

- **Discord OAuth login** (via NextAuth) with an **admin-only** dashboard.
- **Meetings CRUD** — create, edit, and delete events (title, date, location,
  description, section).
- **QR check-in** — each meeting gets a scannable code; members verify attendance
  by opening `/verify/[code]`.
- **Discord scheduled events** — creating a meeting can create a matching event in
  the club's Discord guild.
- **Statistics & charts** — attendance and activity per member.
- **CSV export** of attendance data.
- **Sections** — *Aegis*, *Node*, *Connect* (plus a shared "all" category), each
  with its own colour theme.

## Tech stack

- **[Next.js 16](https://nextjs.org/)** (App Router, Server Actions) + **React 19** + **TypeScript**
- **[NextAuth](https://next-auth.js.org/)** (Discord provider)
- **[Supabase](https://supabase.com/)** (Postgres backend)
- **[react-qr-code](https://www.npmjs.com/package/react-qr-code)**, **Tailwind CSS 4**
- **Discord REST API** for scheduled events

## Getting started

> The application lives in the [`ccdca/`](./ccdca) subfolder.

```bash
cd ccdca
pnpm install
pnpm dev        # http://localhost:3000
```

### Configuration

Create `ccdca/.env.local` with:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# NextAuth (Discord OAuth)
DISCORD_CLIENT_ID=
DISCORD_CLIENT_SECRET=
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=

# Discord bot (scheduled events)
DISCORD_BOT_TOKEN=
DISCORD_GUILD_ID=
```

### Database

The app expects Supabase tables including **`meetings`** (title, section,
description, date, location, `secret_code`, `created_by`, `is_active`,
`discord_event_id`), **`attendance`** (`user_id`, `meeting_id`, `scanned_at`), and a
**users** table carrying a `role` column (`admin` unlocks the dashboard).

## Project structure

```
ccdca/
  app/
    page.tsx                 # admin dashboard (tiles)
    meet/                    # list / create / edit / delete meetings
    verify/[code]/           # member QR check-in
    stats/  export/          # statistics + CSV export
    actions/                 # server actions (create/update/delete/verify, stats)
    api/auth/[...nextauth]/  # NextAuth (Discord)
    api/export/csv/          # CSV export route
  components/                # Header, Login, charts, controls, section selector
  lib/                       # supabaseClient, discordEventClient, sections
```
