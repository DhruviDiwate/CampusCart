import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Scale, X, ArrowRight } from 'lucide-react';
import { useCampusCart } from '@/context/CampusCartContext';
import { Button } from '@/components/ui/button';

export function CompareFloatingBar() {
  const { products, compareIds, toggleCompare, clearCompare } = useCampusCart();
  const location = useLocation();

  const showOnRoute =
    location.pathname.startsWith('/marketplace') || location.pathname.startsWith('/product/');

  if (compareIds.length === 0 || !showOnRoute) {
    return null;
  }

  const selected = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  if (selected.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-30 w-[94vw] max-w-3xl -translate-x-1/2 rounded-2xl border border-slate-700 bg-[#0B1120]/95 p-3 text-white shadow-2xl backdrop-blur-md animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 overflow-x-auto">
          <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-violet-600/25 px-2.5 py-1.5 text-xs font-semibold text-violet-200">
            <Scale className="h-4 w-4 text-violet-300" />
            <span>Compare ({selected.length}/4)</span>
          </div>
          <div className="flex items-center gap-2">
            {selected.map((item) => (
              <div
                key={item.id}
                className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 py-1 pl-1 pr-2 text-xs"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-6 w-6 rounded-lg object-cover"
                />
                <span className="max-w-[96px] truncate text-slate-200">{item.title}</span>
                <button
                  onClick={() => toggleCompare(item.id)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                  aria-label={`Remove ${item.title} from compare`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button
            onClick={clearCompare}
            className="px-2 py-1 text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            Clear
          </button>
          <Link to="/compare">
            <Button size="sm" className="gap-1.5 whitespace-nowrap">
              Compare Now
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
