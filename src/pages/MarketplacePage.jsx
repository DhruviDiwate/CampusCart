import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Plus, PackageOpen, AlertCircle } from 'lucide-react';
import { useCampusCart } from '@/context/CampusCartContext';
import { CATEGORIES, CONDITIONS } from '@/data/sampleProducts';
import { ProductCard, ProductCardSkeleton } from '@/components/marketplace/ProductCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Select } from '@/components/ui/input';

export function MarketplacePage() {
  const { products, loadingProducts, backendError } = useCampusCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [condition, setCondition] = useState('All');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [hideSold, setHideSold] = useState(false);

  useEffect(() => {
    const paramQ = searchParams.get('q');
    const paramCat = searchParams.get('category');
    if (paramQ !== null) setQuery(paramQ);
    if (paramCat !== null) setCategory(paramCat);
  }, [searchParams]);

  const updateCategory = (cat) => {
    setCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next);
  };

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setCondition('All');
    setMaxPrice('');
    setSortBy('newest');
    setHideSold(false);
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const maxP = maxPrice ? Number(maxPrice) : null;

    const list = products.filter((item) => {
      if (hideSold && item.status === 'sold') return false;
      if (category !== 'All' && item.category !== category) return false;
      if (condition !== 'All' && item.condition !== condition) return false;
      if (maxP !== null && !Number.isNaN(maxP) && item.price > maxP) return false;

      if (q) {
        const hay = `${item.title} ${item.description} ${item.category} ${item.sellerName} ${Object.values(
          item.specs || {}
        ).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [products, query, category, condition, maxPrice, sortBy, hideSold]);

  const hasActiveFilters =
    query.trim() !== '' || category !== 'All' || condition !== 'All' || maxPrice !== '' || hideSold;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge>Marketplace</Badge>
            <Badge variant="sample">Includes Demo Sample Data</Badge>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0B1120]">
            Browse Student Listings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search verified peer listings, filter by condition and budget, or compare options side-by-side.
          </p>
        </div>
        <Link to="/sell">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Sell a Product
          </Button>
        </Link>
      </div>

      {backendError && (
        <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{backendError}</span>
        </div>
      )}

      {/* Category Pill Strip */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button
          onClick={() => updateCategory('All')}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
            category === 'All'
              ? 'bg-[#0B1120] text-white shadow-xs'
              : 'border border-slate-200 bg-white text-slate-600 hover:border-violet-300 hover:text-violet-700'
          }`}
        >
          All Categories ({products.length})
        </button>
        {CATEGORIES.map((cat) => {
          const count = products.filter((p) => p.category === cat.id).length;
          return (
            <button
              key={cat.id}
              onClick={() => updateCategory(cat.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                category === cat.id
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-violet-300 hover:text-violet-700'
              }`}
            >
              {cat.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Search & Filter Controls */}
      <div className="mt-5 grid gap-3 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, specs, or sellers..."
            className="pl-10 pr-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <Select
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          aria-label="Filter by condition"
        >
          <option value="All">All Conditions</option>
          {CONDITIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>

        <Input
          type="number"
          min="0"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Max price (₹)"
          aria-label="Maximum price"
        />

        <Select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort products"
        >
          <option value="newest">Sort: Newest First</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </Select>
      </div>

      {/* Results Meta */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex flex-wrap items-center gap-4 text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <SlidersHorizontal className="h-4 w-4 text-violet-600" />
            Showing <strong className="text-slate-900 tabular-nums">{filteredProducts.length}</strong>{' '}
            {filteredProducts.length === 1 ? 'listing' : 'listings'}
          </span>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={hideSold}
              onChange={(e) => setHideSold(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
            />
            Hide sold items
          </label>
        </div>

        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-900 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Clear all filters
          </button>
        )}
      </div>

      {/* Product Grid / Skeleton / Empty */}
      {loadingProducts ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-xs">
            <PackageOpen className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
            No matching campus listings found
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Try loosening your price limit or search keywords, or publish an item yourself.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={resetFilters}>
              Reset Filters
            </Button>
            <Link to="/sell">
              <Button>List a Product</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
