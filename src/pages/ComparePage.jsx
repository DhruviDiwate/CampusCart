import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Scale, Plus, X, Trophy, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useCampusCart } from '@/context/CampusCartContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/input';
import { formatPrice, getConditionBadgeStyle, cn } from '@/lib/utils';

const CONDITION_RANK = { New: 4, 'Like New': 3, Good: 2, Fair: 1 };

export function ComparePage() {
  const { products, compareIds, toggleCompare, clearCompare } = useCampusCart();
  const [pickerValue, setPickerValue] = useState('');
  const [onlyDifferences, setOnlyDifferences] = useState(false);

  const selectedProducts = useMemo(
    () => compareIds.map((id) => products.find((p) => p.id === id)).filter(Boolean),
    [compareIds, products]
  );

  const availableToAdd = useMemo(
    () => products.filter((p) => !compareIds.includes(p.id) && p.status !== 'sold'),
    [products, compareIds]
  );

  const allSpecKeys = useMemo(() => {
    const keys = new Set();
    selectedProducts.forEach((p) => {
      Object.keys(p.specs || {}).forEach((k) => keys.add(k));
    });
    const list = Array.from(keys);
    if (!onlyDifferences || selectedProducts.length < 2) return list;

    return list.filter((k) => {
      const values = new Set(selectedProducts.map((p) => p.specs?.[k] || '—'));
      return values.size > 1;
    });
  }, [selectedProducts, onlyDifferences]);

  const lowestPriceId = useMemo(() => {
    if (selectedProducts.length < 2) return null;
    return [...selectedProducts].sort((a, b) => a.price - b.price)[0]?.id;
  }, [selectedProducts]);

  const bestConditionId = useMemo(() => {
    if (selectedProducts.length < 2) return null;
    return [...selectedProducts].sort(
      (a, b) => (CONDITION_RANK[b.condition] || 0) - (CONDITION_RANK[a.condition] || 0)
    )[0]?.id;
  }, [selectedProducts]);

  const handleAddProduct = (e) => {
    const id = e.target.value;
    if (!id) return;
    toggleCompare(id);
    setPickerValue('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <Badge className="mb-2 gap-1.5">
            <Scale className="h-3.5 w-3.5" />
            Smart Comparison
          </Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0B1120]">
            Compare Campus Products
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Select up to 4 products to compare actual asking prices, condition, and specifications side-by-side.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {selectedProducts.length >= 2 && (
            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyDifferences}
                onChange={(e) => setOnlyDifferences(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
              />
              Only spec differences
            </label>
          )}
          {selectedProducts.length < 4 && (
            <Select
              value={pickerValue}
              onChange={handleAddProduct}
              className="w-64"
              aria-label="Add product to compare"
            >
              <option value="">+ Add product ({selectedProducts.length}/4)...</option>
              {availableToAdd.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title} ({formatPrice(item.price)})
                </option>
              ))}
            </Select>
          )}
          {selectedProducts.length > 0 && (
            <Button variant="outline" size="sm" onClick={clearCompare}>
              Clear All
            </Button>
          )}
        </div>
      </div>

      {selectedProducts.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-200 bg-[#F7F5FF] text-violet-700">
            <Scale className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
            No products selected for comparison
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Pick items from the dropdown above or click the scale button on any product card in the Marketplace.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/marketplace">
              <Button className="gap-2">
                Browse Marketplace
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Button
              variant="secondary"
              onClick={() => {
                products.slice(0, 2).forEach((p) => toggleCompare(p.id));
              }}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Load 2 Sample Laptops
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70">
                <th className="w-48 p-5 align-top text-xs font-bold uppercase tracking-wider text-slate-500">
                  Attribute
                </th>
                {selectedProducts.map((product) => (
                  <th key={product.id} className="min-w-[220px] p-5 align-top">
                    <div className="relative rounded-2xl border border-slate-200 bg-white p-3">
                      <button
                        onClick={() => toggleCompare(product.id)}
                        className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        aria-label={`Remove ${product.title}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <Link to={`/product/${product.id}`}>
                        <img
                          src={product.imageUrl}
                          alt={product.title}
                          className="aspect-[4/3] w-full rounded-xl object-cover bg-slate-50"
                        />
                      </Link>
                      <div className="mt-3">
                        <div className="flex flex-wrap gap-1">
                          {product.isSample && (
                            <Badge variant="sample" className="text-[10px]">
                              Demo Sample
                            </Badge>
                          )}
                          {product.id === lowestPriceId && (
                            <Badge variant="success" className="gap-1 text-[10px]">
                              <Trophy className="h-3 w-3" />
                              Lowest Price
                            </Badge>
                          )}
                        </div>
                        <Link
                          to={`/product/${product.id}`}
                          className="mt-1.5 block font-display text-sm font-bold text-slate-900 hover:text-violet-700"
                        >
                          {product.title}
                        </Link>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-sm">
              <tr className="bg-[#F7F5FF]/60">
                <td className="p-4 font-semibold text-slate-700">Asking Price</td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4">
                    <span className="font-mono text-xl font-extrabold text-[#0B1120] tabular-nums">
                      {formatPrice(p.price)}
                    </span>
                    {p.sampleRetailPrice && (
                      <div className="mt-0.5 text-xs text-slate-400">
                        Indicative demo ref:{' '}
                        <span className="line-through tabular-nums">
                          {formatPrice(p.sampleRetailPrice)}
                        </span>
                      </div>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-700">Condition</td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                          getConditionBadgeStyle(p.condition)
                        )}
                      >
                        {p.condition === 'New' ? 'New (Unused)' : `Used • ${p.condition}`}
                      </span>
                      {p.id === bestConditionId && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Top Condition
                        </span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-700">Category</td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-slate-600">
                    {p.category}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-700">Seller &amp; Meetup Spot</td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4">
                    <p className="font-medium text-slate-900">{p.sellerName}</p>
                    <p className="text-xs text-slate-500">{p.meetupLocation}</p>
                  </td>
                ))}
              </tr>

              {allSpecKeys.map((specKey) => (
                <tr key={specKey} className="hover:bg-slate-50/70">
                  <td className="p-4 font-semibold text-slate-700">{specKey}</td>
                  {selectedProducts.map((p) => (
                    <td key={p.id} className="p-4 text-slate-700">
                      {p.specs?.[specKey] || <span className="text-slate-300">—</span>}
                    </td>
                  ))}
                </tr>
              ))}

              <tr className="bg-slate-50/50">
                <td className="p-4 font-semibold text-slate-700">Next Step</td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4">
                    <div className="flex flex-col gap-2">
                      <Link to={`/product/${p.id}`}>
                        <Button variant="navy" size="sm" className="w-full">
                          View Listing
                        </Button>
                      </Link>
                      <Link
                        to="/ai-evaluator"
                        state={{
                          prefill: {
                            productName: p.title,
                            category: p.category,
                            condition: p.condition,
                            askingPrice: p.price,
                            budget: Math.round(p.price * 1.1),
                            intendedUsage: `College ${p.category.toLowerCase()} usage`,
                            specs: Object.entries(p.specs || {})
                              .map(([k, v]) => `${k}: ${v}`)
                              .join(', '),
                          },
                        }}
                      >
                        <Button variant="secondary" size="sm" className="w-full gap-1.5">
                          <Sparkles className="h-3.5 w-3.5" />
                          AI Evaluate
                        </Button>
                      </Link>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
