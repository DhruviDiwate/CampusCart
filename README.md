# CampusCart — AI-Powered Student Marketplace

CampusCart is a student-first campus marketplace built with React, Vite, Tailwind CSS, Lucide Icons, Supabase, and a server-side Gemini AI Product Evaluator ready for Vercel deployment.

## Features
- **8 Complete Pages**: Home, Marketplace, Product Details, Sell a Product, Compare Products, AI Product Evaluator, Student Dashboard, and Login / Sign Up.
- **Zero-Key-Leak AI Integration**: `POST /api/evaluate` runs via Vercel Serverless Functions (`api/evaluate.js`) and Vite dev middleware (`vite.config.js`), keeping `GEMINI_API_KEY` strictly on the server.
- **Dual Mode Persistence**: Works immediately in local Campus Sandbox mode (`localStorage` + clearly labeled sample catalog) and upgrades seamlessly to live Supabase Auth, PostgreSQL, and Storage when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured.

## Local Development
1. Copy `.env.example` to `.env` and optionally fill in your Supabase & Gemini keys:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies & run the dev server:
   ```bash
   npm install
   npm run dev
   ```

## Supabase Setup
Run [`supabase/schema.sql`](supabase/schema.sql) inside your Supabase SQL Editor to create the `profiles`, `products`, `saved_products`, `enquiries` tables, RLS policies, and the `product-images` storage bucket.

## Vercel Deployment
1. Push this repository to GitHub and import into Vercel.
2. Add environment variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL` (optional for sandbox, required for live DB)
   - `VITE_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY` (Server-side only — do not prefix with `VITE_`)
3. Deploy — `vercel.json` routes `/api/*` to serverless functions and all client routes to `index.html`.
