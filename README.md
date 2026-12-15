# Sanjana Chinta — Software Engineer Portfolio

A modern, full-stack portfolio website and secure admin dashboard built with React, TypeScript, Tailwind CSS, Motion, `@react-pdf/renderer`, Express, and Supabase.

## Features

- **Dark Burgundy & Rose Gold Visual System** (`#3B101F`, `#511B30`, `#681F3A`, `#C58B86`, `#D9AAA2`, `#E8C9B8`, `#FAF4F0`, `#241A1D`).
- **Interactive Two-Column Project Showcase**: Instant project switching without page navigation, displaying features, technologies, problem solved, contribution, and verified GitHub/demo links.
- **Animated Tech Stack Marquee**: Seamless infinite right-to-left marquee with technology icons, pause-on-hover, and 7 categorized technology groups.
- **Dynamic A4 Portfolio PDF Generator**: Built with `@react-pdf/renderer`, compiling the latest published portfolio data into a styled downloadable PDF.
- **Secure Admin Dashboard (`/admin`)**: Full CRUD management for Profile, Projects (publish/unpublish/reorder/preview), Tech Stack, Education, Experience, Certifications, Contact Messages, and PDF/Site Settings.
- **Dual Backend Support**: Connects directly to **Supabase** (Auth, PostgreSQL, Storage, RLS) when `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` are configured, and includes a persistent Express API backend out of the box.

## Local Installation

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000` for the public portfolio and `http://localhost:3000/admin` for the admin dashboard.

## Connecting Supabase

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and execute the entire `supabase/schema.sql` file.
   - This creates all 8 tables (`profiles`, `projects`, `skills`, `education`, `experience`, `certifications`, `contact_messages`, `site_settings`), Row Level Security (RLS) policies, and the `portfolio-media` storage bucket.
3. In **Authentication -> Providers -> Email**, disable public signups so only your admin user can authenticate.
4. In **Authentication -> Users**, create your admin user with your email and a strong password.
5. Add your public Supabase keys to `.env` (or your hosting provider environment variables):
   ```env
   VITE_SUPABASE_URL="https://your-project-ref.supabase.co"
   VITE_SUPABASE_ANON_KEY="your-anon-public-key"
   ```
   *(Never expose the Supabase `service_role` key in frontend code.)*

## Built-in Server Admin Setup (When Running Without Supabase)

- Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` (or Environment Secrets), **or**
- Visit `/admin` on first launch to claim the admin account directly via the one-time setup form (stored securely using salted `scrypt` password hashing).

## Production Build & Deployment

### GitHub + Vercel / Netlify (with Supabase)

1. Push the repository to GitHub (ensure `.env`, `data/`, and `uploads/` are ignored via `.gitignore`).
2. Import the repository into **Vercel** or **Netlify**.
3. Set Build Command: `npm run build` and Output Directory: `dist`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Environment Variables.
5. For SPA routing (`/admin`), ensure fallback rewrites route to `/index.html` (or deploy as a Node service with `npm run start`).

### Node.js Full-Stack Deployment

```bash
npm run build
npm run start
```
