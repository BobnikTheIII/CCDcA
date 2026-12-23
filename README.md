# CCDcA — Club Attendance & Meeting Management

> **Status: porzucony (grudzień 2026).** Aplikacja nie jest już nigdzie uruchomiona,
> a jej bot Discord i baza Supabase zostały usunięte. Kod zostaje jako archiwum.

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

```bash
cp .env.example .env.local   # then fill in the values
```

[`ccdca/.env.example`](./ccdca/.env.example) lists every variable: Supabase, NextAuth
(Discord OAuth) and the Discord bot used for scheduled events.

Meeting times are read and displayed in the server's time zone, so run the app with
`TZ=Europe/Warsaw`.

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
    actions/                 # server actions: meetings, attendance, stats
    api/auth/[...nextauth]/  # NextAuth (Discord)
    api/export/csv/          # CSV export route
  components/                # header, login, meeting form and picker, section selector
    stats/                   # statistics page building blocks
  lib/
    auth.ts                  # session and admin checks (pages and server actions)
    meetings.ts              # meeting queries
    meetingForm.ts           # form parsing and validation
    discord.ts               # Discord scheduled events
    sections.ts              # club sections and their styles
    stats.ts  csv.ts         # pure helpers, covered by lib.test.ts
```

## Checks

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```
