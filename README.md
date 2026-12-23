# Syahra's portfolio

Product & Project Management portfolio with a responsive pink ASCII lily garden,
selected product and engineering work, a photo booth, and a drawboard.
Built with Nuxt 4 (Vue 3). Visual direction is documented in [DESIGN.md](DESIGN.md).

## Rendering

- `/` and `/projects/**` are server-rendered and prerendered at build time.
- `/drawboard/gallery` is rendered on every request without caching, so new drawings show at once.
- `/drawboard` (photo booth and drawing board) renders only in the browser.
- `server/api/hang.post.js` stores booth prints; `server/api/keep-alive.get.js` is the
  daily Vercel Cron that keeps the Supabase project awake.

## Setup

```
npm install
```

Create `.env.local` with the browser-side Supabase settings (see `.env.example`).
`SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` are only needed in Vercel.

### Develop

```
npm run dev
```

### Build and preview the production server

```
npm run build
npm run preview
```

### Lint

```
npm run lint
```

Database setup lives in `supabase/drawboard.sql` and `supabase/booth.sql`.
