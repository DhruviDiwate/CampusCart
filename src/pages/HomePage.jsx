import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Scale,
  ShieldCheck,
  MapPin,
  Leaf,
  Zap,
  ArrowRight,
  Laptop,
  Headphones,
  Cpu,
  BookOpen,
  PenTool,
  Keyboard,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import { useCampusCart } from '@/context/CampusCartContext';
import { CATEGORIES } from '@/data/sampleProducts';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatPrice } from '@/lib/utils';

const CATEGORY_ICONS = {
  Laptops: Laptop,
  Electronics: Headphones,
  'Engineering Kits': Cpu,
  'Books & Notes': BookOpen,
  Stationery: PenTool,
  Accessories: Keyboard,
};

export function HomePage() {
  const { products } = useCampusCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [aiQuickInput, setAiQuickInput] = useState('');
  const navigate = useNavigate();

  const activeProducts = products.filter((p) => p.status !== 'sold');
  const featuredProducts = activeProducts.filter((p) => p.featured).slice(0, 4);
  const recentProducts = activeProducts.slice(0, 4);
  const spotlightProduct =
    activeProducts.find((p) => p.id === 'sample-macbook-air-m2') || activeProducts[0];

  const comparePreviewA =
    activeProducts.find((p) => p.id === 'sample-macbook-air-m2') || activeProducts[0];
  const comparePreviewB =
    activeProducts.find((p) => p.id === 'sample-thinkpad-x1') || activeProducts[1];

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/marketplace?q=${encodeURIComponent(q)}` : '/marketplace');
  };

  const handleAiQuickLaunch = (e) => {
    e.preventDefault();
    navigate('/ai-evaluator', {
      state: {
        prefill: {
          productName: aiQuickInput.trim() || 'MacBook Air M2 16GB',
          category: 'Laptops',
          askingPrice: 68500,
          budget: 72000,
          condition: 'Like New',
          intendedUsage: 'CS coursework, Docker containers, and note-taking',
        },
      },
    });
  };

  return (
    <div className="flex flex-col">
      {/* ASYMMETRIC STARTUP HERO */}
      <section className="relative overflow-hidden border-b border-slate-800 bg-[#0B1120] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(#cbd5e1 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy & Search */}
            <div className="lg:col-span-7 animate-fade-up">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/90 px-3.5 py-1.5 text-xs font-medium text-violet-200">
                <span className="h-2 w-2 rounded-full bg-violet-400" />
                <span>Verified Campus Exchange • Zero Platform Fees</span>
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
                Campus gear, verified by{' '}
                <span className="text-violet-300">peers and AI.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Buy and sell laptops, lab kits, textbooks, and electronics right on campus.
                Compare listings side-by-side and score value for your coursework before you meet.
              </p>

              {/* Integrated Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-white/15 bg-white p-1.5 shadow-xl sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search MacBook, Arduino kit, keyboard, textbooks..."
                    className="h-11 w-full rounded-xl bg-transparent pl-10 pr-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <Button type="submit" size="default" className="h-11 shrink-0 px-6">
                  Search Gear
                </Button>
              </form>

              {/* Popular Queries */}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>Trending:</span>
                {['MacBook', 'Arduino', 'Keyboard', 'Textbooks', 'Monitor'].map((term) => (
                  <button
                    key={term}
                    onClick={() => navigate(`/marketplace?q=${encodeURIComponent(term)}`)}
                    className="rounded-lg border border-slate-700/80 bg-slate-900/70 px-2.5 py-1 text-slate-300 transition-colors hover:border-violet-400/60 hover:text-white cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/marketplace">
                  <Button size="lg" className="gap-2">
                    Explore Marketplace
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/ai-evaluator">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-slate-700 bg-slate-900 text-white hover:bg-slate-800 hover:text-white gap-2"
                  >
                    <Sparkles className="h-4 w-4 text-violet-300" />
                    AI Evaluator
                  </Button>
                </Link>
                <Link
                  to="/sell"
                  className="px-3 py-2 text-sm font-semibold text-violet-300 hover:text-white transition-colors"
                >
                  Sell an item →
                </Link>
              </div>
            </div>

            {/* Right Visual Spotlight Card */}
            {spotlightProduct && (
              <div className="lg:col-span-5">
                <div className="rounded-3xl border border-slate-700/80 bg-slate-900/90 p-4 shadow-2xl">
                  <div className="mb-3 flex items-center justify-between px-1">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Featured Campus Deal
                    </span>
                    <span className="rounded-md border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                      Demo Sample
                    </span>
                  </div>

                  <Link
                    to={`/product/${spotlightProduct.id}`}
                    className="block overflow-hidden rounded-2xl border border-slate-800 bg-white"
                  >
                    <img
                      src={spotlightProduct.imageUrl}
                      alt={spotlightProduct.title}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="mt-4 flex items-start justify-between gap-3 px-1">
                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        {spotlightProduct.category} • {spotlightProduct.condition}
                      </p>
                      <Link
                        to={`/product/${spotlightProduct.id}`}
                        className="mt-0.5 block font-display text-base font-bold text-white hover:text-violet-300"
                      >
                        {spotlightProduct.title}
                      </Link>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-xl font-extrabold text-white tabular-nums">
                        {formatPrice(spotlightProduct.price)}
                      </p>
                      {spotlightProduct.sampleRetailPrice && (
                        <p className="text-[11px] text-slate-400 line-through tabular-nums">
                          {formatPrice(spotlightProduct.sampleRetailPrice)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2 text-slate-300">
                      <ShieldCheck className="h-4 w-4 text-violet-400" />
                      <span>{spotlightProduct.meetupLocation}</span>
                    </div>
                    <Link
                      to={`/product/${spotlightProduct.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-violet-300 hover:text-white"
                    >
                      Inspect
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-violet-700">
              Browse Categories
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1120] sm:text-3xl">
              Built for Every Department
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1 text-sm font-semibold text-violet-700 hover:text-violet-900"
          >
            View all {activeProducts.length} listings
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] || Laptop;
            const count = activeProducts.filter((p) => p.category === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/marketplace?category=${encodeURIComponent(cat.id)}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:bg-[#F7F5FF]/60 hover:shadow-md"
              >
                <div>
                  <div className="mb-3.5 flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-200/70 bg-[#F7F5FF] text-violet-700 transition-colors group-hover:bg-violet-600 group-hover:text-white">
                      <Icon className="h-5 w-5" strokeWidth={1.85} />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-400">
                      {count}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-slate-900">{cat.label}</h3>
                  <p className="mt-1 text-xs leading-snug text-slate-500">{cat.shortDesc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="border-y border-slate-200/80 bg-[#F8FAFC] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <div className="mb-1.5 flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-violet-700">
                  Featured Picks
                </span>
                <Badge variant="sample">Demo Sample Catalog</Badge>
              </div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1120] sm:text-3xl">
                Popular Student Hardware
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Sample listings are clearly labeled for demonstration until you add your own items.
              </p>
            </div>
            <Link to="/marketplace">
              <Button variant="outline" size="sm" className="gap-1.5">
                Browse Marketplace
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* RECENTLY LISTED PRODUCTS */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Latest Activity
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1120] sm:text-3xl">
              Recently Listed on Campus
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Products you submit from the Sell page appear here immediately.
            </p>
          </div>
          <Link to="/sell">
            <Button size="sm" className="gap-1.5">
              List Your Item
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {recentProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* SMART COMPARISON & AI ASSISTANT SPLIT */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Smart Price Comparison Preview */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-7 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <Badge className="gap-1.5">
                  <Scale className="h-3.5 w-3.5" />
                  Smart Comparison
                </Badge>
                <span className="text-xs font-medium text-slate-400">Sample Comparison</span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-[#0B1120]">
                Compare Specs &amp; Price Side-by-Side
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Stack up up to 4 listings to compare asking price, condition grade, campus meetup
                location, and hardware specifications in one table.
              </p>

              {comparePreviewA && comparePreviewB && (
                <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-3">
                  {[comparePreviewA, comparePreviewB].map((item, idx) => (
                    <Link
                      key={item.id}
                      to={`/product/${item.id}`}
                      className="rounded-xl border border-slate-200 bg-white p-3.5 transition-colors hover:border-violet-300"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-violet-700">
                          Option {idx + 1}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                          {item.condition}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-1 text-sm font-bold text-slate-900">
                        {item.title}
                      </p>
                      <p className="mt-1 font-mono text-lg font-bold text-[#0B1120] tabular-nums">
                        {formatPrice(item.price)}
                      </p>
                      <p className="mt-1.5 line-clamp-1 text-xs text-slate-500">
                        {Object.values(item.specs || {})[0] || item.category}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6">
              <Link to="/compare">
                <Button variant="navy" className="w-full gap-2">
                  <Scale className="h-4 w-4" />
                  Open Comparison Matrix
                </Button>
              </Link>
            </div>
          </div>

          {/* AI Shopping Assistant */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-[#0B1120] p-7 text-white shadow-sm">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-semibold text-violet-300">
                <Sparkles className="h-3.5 w-3.5" />
                Gemini AI Assistant
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-white">
                Evaluate Any Deal Before You Meet
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                Enter an item, asking price, your student budget, and intended coursework. Get a
                structured fit score, pros/cons, and an on-campus inspection checklist.
              </p>

              <form onSubmit={handleAiQuickLaunch} className="mt-6 space-y-3">
                <input
                  type="text"
                  value={aiQuickInput}
                  onChange={(e) => setAiQuickInput(e.target.value)}
                  placeholder="e.g., MacBook Air M2 16GB for ₹68,500 (CS & Docker)"
                  className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-4 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                />
                <div className="flex flex-wrap gap-3 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-violet-400" />
                    Coursework fit score
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-violet-400" />
                    Budget check
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-violet-400" />
                    Inspection checklist
                  </span>
                </div>
                <Button type="submit" size="lg" className="mt-2 w-full gap-2">
                  <Sparkles className="h-4 w-4" />
                  Launch AI Product Evaluator
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* CAMPUS COMMUNITY BENEFITS */}
      <section className="border-t border-slate-200/80 bg-[#F8FAFC] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-violet-700">
              Why CampusCart
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1120] sm:text-3xl">
              Designed Around Real Campus Life
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Verified Campus Peers',
                desc: 'Trade within your college network with clear seller badges and department context.',
              },
              {
                icon: MapPin,
                title: 'Safe On-Campus Meetups',
                desc: 'Hand over items at busy public spots like the Library Atrium or Student Union.',
              },
              {
                icon: Zap,
                title: 'Zero Listing Commission',
                desc: 'Keep 100% of your sale price. No shipping labels or marketplace fees.',
              },
              {
                icon: Leaf,
                title: 'Circular Campus Gear',
                desc: 'Pass on lab kits, calculators, and laptops to incoming students every semester.',
              },
            ].map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-violet-200/70 bg-[#F7F5FF] text-violet-700">
                    <Icon className="h-5 w-5" strokeWidth={1.85} />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{benefit.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
