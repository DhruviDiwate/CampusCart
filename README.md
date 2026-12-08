<div align="center">

# 🛒 CampusCart

### AI-Powered Student Marketplace for Indian Colleges

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-violet?style=flat-square)](LICENSE)

**Buy, sell, and discover campus gear — from laptops to lab kits — with verified peers, safe on-campus meetups, and AI-powered deal evaluation. All prices in ₹ INR.**

[Live Demo](#) · [Report a Bug](https://github.com/DhruviDiwate/CampusCart/issues) · [Request a Feature](https://github.com/DhruviDiwate/CampusCart/issues)

</div>

---

## 📸 Screenshots

| Home | Marketplace | AI Evaluator |
|------|-------------|--------------|
| ![Home](public/images/products/laptop-macbook.jpg) | ![Marketplace](public/images/products/arduino-kit.jpg) | ![AI](public/images/products/textbooks-bundle.jpg) |

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🏪 **Marketplace** | Browse, filter, and sort listings by category, condition, and price (₹) |
| 🤖 **AI Deal Evaluator** | Gemini-powered product evaluation — fit score, pros/cons, inspection checklist |
| ⚖️ **Compare Products** | Side-by-side comparison table for up to 4 items |
| 📦 **Sell a Product** | List any campus item in under 2 minutes with image upload |
| 🔖 **Wishlist & Dashboard** | Save items, manage listings, track enquiries |
| 🔒 **Secure Auth** | Supabase Auth with `.edu` email verification |
| 📍 **Campus Meetups** | Pre-defined safe spots — Library Atrium, Student Union, Engineering Quad |
| 💬 **Enquiry System** | Message sellers with optional offer price and reply threads |
| 🌐 **Offline-First Demo** | Full sandbox mode via `localStorage` — no backend required to explore |
| 🔑 **Zero Key Leak** | `GEMINI_API_KEY` lives server-side only, never bundled into the frontend |

---

## 🗂️ Project Structure

```
CampusCart/
├── api/
│   └── evaluate.js          # Vercel serverless function — Gemini AI evaluator
├── public/
│   └── images/products/     # Product demo images
├── src/
│   ├── components/
│   │   ├── layout/          # Navbar, Footer, ToastContainer
│   │   ├── marketplace/     # ProductCard, CompareFloatingBar
│   │   └── ui/              # badge, button, card, dialog, input, tabs
│   ├── context/
│   │   └── CampusCartContext.jsx   # Global state — products, auth, cart, enquiries
│   ├── data/
│   │   └── sampleProducts.js       # Demo catalog with realistic ₹ INR prices
│   ├── lib/
│   │   ├── supabase.js      # Supabase client initialisation
│   │   └── utils.js         # formatPrice (INR), formatRelativeDate, helpers
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── MarketplacePage.jsx
│   │   ├── ProductDetailsPage.jsx
│   │   ├── SellPage.jsx
│   │   ├── ComparePage.jsx
│   │   ├── AiEvaluatorPage.jsx
│   │   ├── DashboardPage.jsx
│   │   └── AuthPage.jsx
│   ├── App.jsx              # Route definitions
│   ├── main.jsx             # React entry point
│   └── index.css            # Tailwind base styles
├── supabase/
│   └── schema.sql           # DB tables, RLS policies, storage bucket
├── .env.example             # ← copy this to .env and fill in keys
├── .gitignore
├── index.html
├── package.json
├── vercel.json              # Vercel routing config
└── vite.config.js           # Vite + Tailwind + local API middleware
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [Git](https://git-scm.com/)
- A [Supabase](https://supabase.com) project *(optional — app works in demo mode without it)*
- A [Google Gemini API Key](https://aistudio.google.com/app/apikey) *(optional — falls back to rule-based evaluator)*

### 1. Clone the repository

```bash
git clone https://github.com/DhruviDiwate/CampusCart.git
cd CampusCart
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your keys:

```env
# Supabase — public client-safe credentials
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here

# Gemini AI — server-side ONLY, never prefix with VITE_
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

> **Note:** Both keys are optional. Without them the app runs in full **Demo Sandbox mode** — all data persists in `localStorage` and the AI Evaluator uses a transparent rule-based fallback.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🗄️ Supabase Setup

If you want live database sync, run [`supabase/schema.sql`](supabase/schema.sql) in your Supabase SQL Editor.

This creates:

- **`profiles`** — student accounts linked to Supabase Auth
- **`products`** — marketplace listings
- **`saved_products`** — user wishlists
- **`enquiries`** — buyer–seller messages with offer prices
- **`product-images`** storage bucket with public read RLS

---

## ☁️ Deploying to Vercel

1. Push this repo to GitHub (already done ✅)
2. Go to [vercel.com](https://vercel.com) → **New Project** → import `CampusCart`
3. Add these environment variables in **Project Settings → Environment Variables**:

| Variable | Where | Required |
|----------|-------|----------|
| `VITE_SUPABASE_URL` | Client + Server | Optional |
| `VITE_SUPABASE_ANON_KEY` | Client + Server | Optional |
| `GEMINI_API_KEY` | **Server only** | Optional |
| `GEMINI_MODEL` | Server only | Optional (default: `gemini-2.5-flash`) |

4. Click **Deploy** — `vercel.json` handles all routing automatically.

> ⚠️ **Important:** `GEMINI_API_KEY` must **never** be prefixed with `VITE_`. The `VITE_` prefix exposes variables to the browser bundle. This key is called only inside `api/evaluate.js` on the server.

---

## 💰 Pricing Philosophy

All demo listings use **realistic Indian Rupee (₹) prices** for the student second-hand market:

| Category | Indicative Range |
|----------|-----------------|
| Laptops (used) | ₹20,000 – ₹75,000 |
| Tablets + Stylus | ₹15,000 – ₹35,000 |
| ANC Headphones | ₹2,000 – ₹6,000 |
| Monitors (used) | ₹8,000 – ₹18,000 |
| Mechanical Keyboards | ₹1,500 – ₹4,000 |
| Arduino / ESP32 Kits | ₹500 – ₹1,500 |
| Engineering Textbooks | ₹300 – ₹800 per bundle |
| Scientific Calculator + Kit | ₹1,200 – ₹2,500 |

Prices are **indicative demo references**, not verified live market data.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 6 |
| Styling | Tailwind CSS v4 |
| UI Components | Radix UI + Lucide Icons |
| State Management | React Context API |
| Backend / Auth / DB | Supabase (PostgreSQL + Auth + Storage) |
| AI Evaluation | Google Gemini 2.5 Flash (server-side) |
| Deployment | Vercel (Serverless Functions) |
| Routing | React Router v7 |

---

## 🔐 Security Notes

- `.env` is listed in `.gitignore` and is **never committed**
- `GEMINI_API_KEY` is loaded only in `api/evaluate.js` (server-side Vercel function) and the local Vite middleware — it is **never sent to the browser**
- Supabase Row-Level Security (RLS) is enforced on all tables — see `supabase/schema.sql`
- All user inputs are validated before database writes

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Made with ❤️ for Indian college students

**[⭐ Star this repo](https://github.com/DhruviDiwate/CampusCart)** if you find it useful!

</div>
