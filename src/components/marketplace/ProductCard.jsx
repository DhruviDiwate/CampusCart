import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Scale, MapPin, ShieldCheck, ArrowUpRight, Check } from 'lucide-react';
import { useCampusCart } from '@/context/CampusCartContext';
import { Button } from '@/components/ui/button';
import { cn, formatPrice, getConditionBadgeStyle } from '@/lib/utils';

export function ProductCard({ product }) {
  const { savedIds, compareIds, toggleSave, toggleCompare } = useCampusCart();
  const isSaved = savedIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const isSold = product.status === 'sold';

  const discountPct =
    product.sampleRetailPrice && product.sampleRetailPrice > product.price
      ? Math.round((1 - product.price / product.sampleRetailPrice) * 100)
      : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-lg hover:shadow-slate-900/5">
      {/* Studio Image Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-slate-50">
        <Link to={`/product/${product.id}`} className="block h-full w-full">
          <img
            src={product.imageUrl}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top-left condition pill */}
        <span
          className={cn(
            'absolute left-3 top-3 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm',
            getConditionBadgeStyle(product.condition)
          )}
        >
          {product.condition}
        </span>

        {/* Top-right wishlist button */}
        <button
          onClick={() => toggleSave(product.id)}
          className={cn(
            'absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border shadow-xs backdrop-blur-md transition-all cursor-pointer',
            isSaved
              ? 'border-violet-600 bg-violet-600 text-white'
              : 'border-slate-200/80 bg-white/95 text-slate-600 hover:border-violet-300 hover:text-violet-600'
          )}
          aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
          title={isSaved ? 'In Wishlist' : 'Add to Wishlist'}
        >
          <Heart className={cn('h-4 w-4', isSaved && 'fill-current')} />
        </button>

        {/* Bottom-left subtle source badge */}
        <span
          className={cn(
            'absolute bottom-2.5 left-3 rounded-md px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm',
            product.isSample
              ? 'border border-amber-200/80 bg-amber-50/90 text-amber-800'
              : 'bg-[#0B1120]/85 text-white'
          )}
        >
          {product.isSample ? 'Demo Sample' : 'Student Listing'}
        </span>

        {isSold && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60 backdrop-blur-[1px]">
            <span className="rounded-full border border-white/25 bg-[#0B1120]/90 px-4 py-1 text-xs font-bold uppercase tracking-widest text-white">
              Sold
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-semibold uppercase tracking-wider text-violet-700">
            {product.category}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="max-w-[125px] truncate">{product.meetupLocation}</span>
          </span>
        </div>

        <Link to={`/product/${product.id}`} className="mt-1.5 block">
          <h3 className="font-display line-clamp-2 min-h-[2.75rem] text-[15px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-violet-700">
            {product.title}
          </h3>
        </Link>

        {/* Price Row */}
        <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
          <span className="font-mono text-xl font-bold tracking-tight text-[#0B1120] tabular-nums">
            {formatPrice(product.price)}
          </span>
          {discountPct && (
            <>
              <span className="text-xs text-slate-400 line-through tabular-nums">
                {formatPrice(product.sampleRetailPrice)}
              </span>
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                -{discountPct}% demo ref
              </span>
            </>
          )}
        </div>

        {/* Seller Verification Line */}
        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
            <div className="flex items-center gap-1.5 truncate">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-violet-600" />
              <span className="truncate font-medium text-slate-700">{product.sellerName}</span>
            </div>
            <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
              {product.sellerBadge}
            </span>
          </div>

          {/* Action Footer */}
          <div className="mt-3 flex items-center gap-2">
            <Link to={`/product/${product.id}`} className="flex-1">
              <Button variant="navy" size="sm" className="w-full gap-1">
                View Details
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Button
              variant={isCompared ? 'default' : 'outline'}
              size="sm"
              onClick={() => toggleCompare(product.id)}
              className="shrink-0 px-2.5"
              title={isCompared ? 'Remove from Compare' : 'Add to Compare'}
              aria-label={isCompared ? 'Remove from Compare' : 'Add to Compare'}
            >
              {isCompared ? <Check className="h-4 w-4" /> : <Scale className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
      <div className="aspect-[4/3] w-full animate-pulse bg-slate-100" />
      <div className="space-y-3 p-4">
        <div className="flex justify-between">
          <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
        </div>
        <div className="space-y-1.5">
          <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200/80" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200/80" />
        </div>
        <div className="h-6 w-24 animate-pulse rounded bg-slate-200" />
        <div className="flex gap-2 pt-2">
          <div className="h-8 flex-1 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-8 w-9 animate-pulse rounded-lg bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
