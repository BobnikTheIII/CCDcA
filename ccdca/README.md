# ccdca

The Next.js application for **CCDcA** — a Discord-integrated club attendance and
meeting-management dashboard. See the [repository README](../README.md) for the
full description, feature list, and configuration.

## Development

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # production build
pnpm lint     # ESLint
pnpm test     # unit tests (Node 22.18+)
```

Requires a `.env.local` with Supabase, NextAuth (Discord), and Discord bot
credentials — see the [repository README](../README.md#configuration).
