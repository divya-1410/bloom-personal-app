# Bloom — Personal Life-Management Sanctuary

A serene, ethereal, cross-device personal life-management Progressive Web App built with **React + TypeScript**, **Vanilla CSS**, **Supabase (Auth + PostgreSQL + RLS + Realtime)**, and ready to deploy on **Vercel**.

Designed to work smoothly on **Windows laptops** and **Android phones**, with automatic cloud synchronisation once connected to your Supabase project.

## Features

- **Today Dashboard**: Illustrated countryside greeting banner (Dawn / Morning / Sunset / Night scenes with wildflowers that bloom as habits complete), liquid-fill Habit cards with botanical illustrations & XP animations, animated pouring Water glass, Top Three Priorities, Day Horizon timeline & Mood check-in, Walnut wood Library bookshelf, draggable Twilight Moon Sleep arc, Orchard Blossom Tree, Guided Breathing petals (`1 / 3 / 5 / 10 min`), concentric Life Balance rings, and a 37-week Consistency heatmap.
- **Planner**: Daily, weekly, and monthly calendar views with tasks, priorities, time blocks, reminders, and recurring rules (`daily`, `weekdays`, `weekly`, `monthly`).
- **Habits**: Create, edit, and delete habits with custom pastel colours, botanical flowers, icons, categories (`Body`, `Mind`, `Life`), frequencies, streaks, and a 7-day tracking matrix.
- **Goals & 2027 Vision Board**: Track counter goals (with optional automatic habit linking) and milestone checklists, plus an editable 2027 vision board.
- **Reading Nook**: Visual walnut bookshelf, Currently Reading / Completed / Want to Read filters, page progress sliders, annual reading goal editor, star ratings, and a Favourite Quotes collection.
- **Wellness**: Sleep arc & bedtime/wake details, interactive water tracker, steps & movement ring, Morning/Afternoon/Evening self-care checklists, and Mood history log.
- **Journal**: Daily reflection composer, 3-line gratitude section, private note mask toggle, mood tags, live search, and date-based history.
- **Personalisation & Sync**: Editable display name, canvas warmth themes (`Linen Classic`, `Soft Rose`, `Morning Sage`), widget visibility toggles, JSON backup/restore, Supabase Auth (Email/Password + Magic Link), and PWA installation.

## Local Development

```bash
npm install
npm run dev
```

Out of the box, Bloom runs in **Local Mode** with all changes saved automatically to `localStorage` so you can explore every feature immediately.

## Connecting Supabase (Cloud Sync & Auth)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard and run [`supabase/schema.sql`](supabase/schema.sql).
   - Creates `public.bloom_user_state` and `public.profiles`.
   - Enables strict **Row Level Security (RLS)** so each user can only read/write their own rows.
   - Enables **Supabase Realtime** for instant laptop ↔ Android sync.
3. In **Authentication → Providers**, keep Email enabled (optionally configure redirect URLs for Magic Link).
4. Copy `.env.example` to `.env.local` and fill in your credentials:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_PUBLIC_KEY
   ```
   *(You can also paste these directly inside Bloom under **Settings → Cloud sync** without rebuilding.)*

## Deploying to Vercel

1. Push this directory to a GitHub repository.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Framework preset is automatically detected as **Vite** (`npm run build`, output directory `dist`).
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Project Settings → Environment Variables**.
5. Click **Deploy**. `vercel.json` is already configured with SPA rewrites, security headers, and service worker headers.

## Installing as an App (PWA)

- **Windows (Chrome / Edge)**: Open your deployed URL and click the **Install Bloom** icon in the address bar.
- **Android (Chrome)**: Open your deployed URL, tap **⋮ → Add to Home screen / Install app**.

## Testing
- `npm test` (Node 22+), `npm run lint`, `npm run build`
- RLS, against a local throwaway Postgres only: `psql -v ON_ERROR_STOP=1 -f supabase/rls_test.sql`

## Release checklist
1. Export a JSON backup.
2. Run `supabase/schema.sql` in the SQL Editor (safe to re-run).
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel. Never use the service-role key.
4. In Supabase Auth, set the Site URL and redirect URLs to your app URL.
5. With two accounts, confirm neither sees the other's data.
6. Check two-device sync, offline edit and reconnect, password reset, PWA install and reminders.
