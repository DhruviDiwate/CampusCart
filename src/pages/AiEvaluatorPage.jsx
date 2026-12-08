import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  TrendingDown,
  AlertCircle,
  Info,
  RotateCcw,
  HelpCircle,
  FileSearch,
  Scale,
  ArrowUpRight,
  Cpu,
} from 'lucide-react';
import { useCampusCart } from '@/context/CampusCartContext';
import { CATEGORIES, CONDITIONS } from '@/data/sampleProducts';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Textarea, Select } from '@/components/ui/input';
import { formatPrice } from '@/lib/utils';

const PRESET_EVALUATIONS = [
  {
    label: 'CS Laptop (₹68,500)',
    data: {
      productName: 'MacBook Air 13" M2 (16GB RAM / 512GB SSD)',
      category: 'Laptops',
      condition: 'Like New',
      askingPrice: 68500,
      budget: 72000,
      intendedUsage:
        'Computer Science coursework, VS Code, Docker, React builds, and 8-hour library battery',
      specs: 'M2 chip, 16GB unified memory, 512GB SSD, 96% battery health',
    },
  },
  {
    label: 'Arduino Lab Kit (₹780)',
    data: {
      productName: 'Arduino Uno R3, Breadboard & Sensor Lab Kit',
      category: 'Engineering Kits',
      condition: 'Like New',
      askingPrice: 780,
      budget: 1000,
      intendedUsage: 'Sophomore embedded systems lab and weekend robotics hackathon',
      specs: 'Uno R3, 830 breadboard, HC-SR04, OLED display, pocket digital multimeter',
    },
  },
  {
    label: 'Sparse Specs (Test Gaps)',
    data: {
      productName: 'Used Dell Laptop',
      category: 'Laptops',
      condition: 'Good',
      askingPrice: 24500,
      budget: '',
      intendedUsage: 'CAD modeling and engineering coursework',
      specs: '',
    },
  },
];

export function AiEvaluatorPage() {
  const { products } = useCampusCart();
  const location = useLocation();

  const [form, setForm] = useState({
    productName: 'MacBook Air 13" M2 (16GB RAM / 512GB SSD)',
    category: 'Laptops',
    condition: 'Like New',
    askingPrice: '68500',
    budget: '72000',
    intendedUsage: 'CS coursework, coding projects, and note-taking in lectures',
    specs: '16GB RAM, 512GB SSD, 96% battery health',
  });
  const [sourceListingMeta, setSourceListingMeta] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const prefill = location.state?.prefill;
    if (prefill) {
      setForm({
        productName: prefill.productName || '',
        category: prefill.category || 'Laptops',
        condition: prefill.condition || 'Like New',
        askingPrice: prefill.askingPrice ? String(prefill.askingPrice) : '',
        budget: prefill.budget ? String(prefill.budget) : '',
        intendedUsage: prefill.intendedUsage || '',
        specs: prefill.specs || '',
      });
      setSourceListingMeta(prefill.sourceListingMeta || null);
    }
  }, [location.state]);

  const catalogMatches = useMemo(() => {
    const budgetNum = Number(form.budget) || Number(form.askingPrice) || 99999;
    return products
      .filter(
        (p) =>
          p.status !== 'sold' &&
          p.id !== sourceListingMeta?.id &&
          (p.category === form.category || p.price <= budgetNum) &&
          p.price <= budgetNum
      )
      .sort((a, b) => a.price - b.price)
      .slice(0, 3);
  }, [products, form.category, form.budget, form.askingPrice, sourceListingMeta]);

  const runEvaluation = async () => {
    setError('');

    if (!form.productName.trim() || !form.intendedUsage.trim()) {
      setError('Please enter both the product name and your intended campus usage.');
      return;
    }

    if ((form.askingPrice && Number(form.askingPrice) < 0) || (form.budget && Number(form.budget) < 0)) {
      setError('Price and user budget cannot be negative.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: form.productName,
          category: form.category,
          condition: form.condition,
          askingPrice: Number(form.askingPrice) || 0,
          budget: Number(form.budget) || 0,
          intendedUsage: form.intendedUsage,
          specs: form.specs,
          catalogMatches: catalogMatches.map((m) => ({
            id: m.id,
            title: m.title,
            price: m.price,
            condition: m.condition,
            category: m.category,
            isSample: Boolean(m.isSample),
          })),
          sourceListingMeta,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'Failed to evaluate product.');
      }

      setResult(data);
    } catch (err) {
      setError(err.message || 'Unable to reach the evaluation endpoint.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runEvaluation();
  };

  const ev = result?.evaluation;
  const overall = ev?.overallEvaluation || {};
  const score = overall.score ?? 0;
  const scoreColor =
    score >= 80
      ? 'text-emerald-700 border-emerald-200 bg-emerald-50'
      : score >= 60
      ? 'text-violet-700 border-violet-200 bg-violet-50'
      : 'text-amber-700 border-amber-200 bg-amber-50';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <Badge className="mb-2 gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            AI Product Evaluator
          </Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0B1120]">
            Structured Product Evaluation Dashboard
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Powered by a secure server-side Gemini API endpoint. Never invents specifications,
            identifies assumptions, and separates user-submitted claims from verified data.
          </p>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Presets:</span>
          {PRESET_EVALUATIONS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setError('');
                setSourceListingMeta(null);
                setForm({
                  ...preset.data,
                  askingPrice: preset.data.askingPrice ? String(preset.data.askingPrice) : '',
                  budget: preset.data.budget ? String(preset.data.budget) : '',
                });
              }}
              className="rounded-full border border-violet-200 bg-[#F7F5FF] px-3 py-1 text-xs font-semibold text-violet-700 hover:bg-violet-100 cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Input Form (All 7 Required Inputs) */}
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0B1120]">
              Evaluation Inputs
            </h2>
            {sourceListingMeta && (
              <Badge variant="secondary" className="text-[10px]">
                Linked Listing
              </Badge>
            )}
          </div>

          {error && (
            <div className="flex items-start justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={runEvaluation}
                className="inline-flex shrink-0 items-center gap-1 font-bold underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Retry
              </button>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              1. Product Name *
            </label>
            <Input
              value={form.productName}
              onChange={(e) => {
                setSourceListingMeta(null);
                setForm((f) => ({ ...f, productName: e.target.value }));
              }}
              placeholder="e.g., Lenovo ThinkPad X1 Carbon Gen 10"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                2. Product Category
              </label>
              <Select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                3. Product Condition
              </label>
              <Select
                value={form.condition}
                onChange={(e) => setForm((f) => ({ ...f, condition: e.target.value }))}
              >
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                4. Price (₹)
              </label>
              <Input
                type="number"
                min="0"
                value={form.askingPrice}
                onChange={(e) => setForm((f) => ({ ...f, askingPrice: e.target.value }))}
                placeholder="e.g., 1200"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                5. User Budget (₹)
              </label>
              <Input
                type="number"
                min="0"
                value={form.budget}
                onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
                placeholder="e.g., 1500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              6. Specifications
            </label>
            <Textarea
              value={form.specs}
              onChange={(e) => setForm((f) => ({ ...f, specs: e.target.value }))}
              placeholder="e.g., Intel i7-1260P, 16GB RAM, 512GB NVMe SSD, 88% battery health, original 65W USB-C charger"
              rows={2}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              7. Intended Usage *
            </label>
            <Textarea
              value={form.intendedUsage}
              onChange={(e) => setForm((f) => ({ ...f, intendedUsage: e.target.value }))}
              placeholder="e.g., SolidWorks CAD, Python ML notebooks, or reading lecture PDFs"
              rows={3}
              required
            />
          </div>

          <Button type="submit" size="lg" disabled={loading} className="w-full gap-2">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Evaluating Product...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Run AI Evaluation
              </>
            )}
          </Button>
        </form>

        {/* Right Evaluation Dashboard */}
        <div className="lg:col-span-7">
          {loading ? (
            <div className="flex h-full min-h-[480px] flex-col items-center justify-center rounded-3xl border border-violet-200 bg-[#F7F5FF] p-8 text-center">
              <Loader2 className="h-10 w-10 animate-spin text-violet-600" />
              <h3 className="mt-4 font-display text-lg font-bold text-[#0B1120]">
                Running Server-Side Evaluation...
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-600">
                Auditing specifications, identifying missing data, and assessing suitability for
                your stated purpose.
              </p>
            </div>
          ) : !ev ? (
            <div className="flex h-full min-h-[480px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-200 bg-[#F7F5FF] text-violet-700">
                <Sparkles className="h-7 w-7" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
                Ready for Transparent Product Evaluation
              </h3>
              <p className="mt-2 max-w-md text-sm text-slate-600">
                Submit the 7 fields on the left—or test the <strong>Sparse Specs</strong> preset to
                see how missing data and assumptions are flagged honestly.
              </p>
            </div>
          ) : (
            <div className="space-y-5 animate-fade-up">
              {/* Honest Mode Disclosure Banner */}
              {!result.isAiGenerated ? (
                <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-xs text-amber-950">
                  <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <div>
                    <p className="font-bold">
                      Rule-Based Demonstration Mode (Not AI-Generated)
                    </p>
                    <p className="mt-0.5 leading-relaxed text-amber-900">{result.notice}</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 rounded-2xl border border-violet-200 bg-violet-50 px-4 py-3 text-xs font-medium text-violet-950">
                  <Sparkles className="h-4 w-4 shrink-0 text-violet-600" />
                  <span>
                    Live AI Evaluation generated server-side via <strong>{result.model}</strong>.
                  </span>
                </div>
              )}

              {/* 1. Overall Evaluation + Reasoning */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
                  <div className="max-w-lg">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Overall Evaluation
                    </span>
                    <h2 className="mt-0.5 font-display text-2xl font-extrabold text-[#0B1120]">
                      {overall.verdict}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      {overall.summary}
                    </p>
                  </div>

                  <div
                    className={`flex h-20 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border ${scoreColor}`}
                  >
                    <span className="font-mono text-2xl font-extrabold tabular-nums">{score}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      Score / 100
                    </span>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Evaluation Reasoning
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {overall.reasoning}
                  </p>
                </div>
              </div>

              {/* 2. Price-to-Feature & Suitability */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#0B1120]">
                    <Scale className="h-4 w-4 text-violet-600" />
                    Price-to-Feature Assessment
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {ev.priceToFeatureAssessment}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#0B1120]">
                    <CheckCircle2 className="h-4 w-4 text-violet-600" />
                    Suitability for Stated Purpose
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {ev.purposeSuitability}
                  </p>
                </div>
              </div>

              {/* 3. Advantages & Disadvantages */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5">
                  <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-emerald-950">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Advantages
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                    {(ev.advantages || []).map((adv, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                        <span>{adv}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-5">
                  <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-amber-950">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    Disadvantages &amp; Risks
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                    {(ev.disadvantages || []).map((dis, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                        <span>{dis}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 4. Missing Information & Assumptions */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-5">
                  <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-rose-950">
                    <HelpCircle className="h-4 w-4 text-rose-600" />
                    Missing Information
                  </h3>
                  {(ev.missingInformation || []).length === 0 ? (
                    <p className="mt-2 text-xs text-slate-600">
                      Core specification and budget fields were provided; verify details in person.
                    </p>
                  ) : (
                    <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                      {ev.missingInformation.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#0B1120]">
                    <Info className="h-4 w-4 text-violet-600" />
                    Explicit Assumptions
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-xs text-slate-600">
                    {(ev.assumptions || []).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 5. Important Checks Before Purchasing */}
              <div className="rounded-2xl border border-violet-200/80 bg-[#F7F5FF] p-5">
                <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#0B1120]">
                  <ShieldCheck className="h-4 w-4 text-violet-600" />
                  Important Checks Before Purchasing
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                  {(ev.prePurchaseChecks || []).map((check, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono font-bold text-violet-700">{idx + 1}.</span>
                      <span>{check}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 6. Data Provenance: Verified vs User-Provided */}
              {ev.dataProvenance && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#0B1120]">
                    <FileSearch className="h-4 w-4 text-slate-600" />
                    Data Provenance (Verified vs. User-Provided)
                  </h3>
                  <p className="mt-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                    <strong>Verified Context: </strong>
                    {ev.dataProvenance.verifiedContext}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(ev.dataProvenance.userProvided || []).map((entry, idx) => (
                      <span
                        key={idx}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-600"
                      >
                        {entry}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* 7. Alternative Recommendations (Only When Sufficient Data Exists) */}
              {ev.alternativeRecommendations && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#0B1120]">
                      <TrendingDown className="h-4 w-4 text-violet-600" />
                      Alternative Recommendations
                    </h3>
                    <Badge
                      variant={
                        ev.alternativeRecommendations.hasSufficientData ? 'success' : 'secondary'
                      }
                    >
                      {ev.alternativeRecommendations.hasSufficientData
                        ? 'Sufficient Data'
                        : 'Insufficient Data'}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {ev.alternativeRecommendations.summary}
                  </p>

                  {ev.alternativeRecommendations.hasSufficientData &&
                    Array.isArray(ev.alternativeRecommendations.suggestions) &&
                    ev.alternativeRecommendations.suggestions.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {ev.alternativeRecommendations.suggestions.map((alt, idx) => (
                          <div
                            key={idx}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-slate-900">
                                {alt.title}
                                {alt.price ? ` — ${formatPrice(alt.price)}` : ''}
                              </p>
                              <p className="mt-0.5 text-slate-600">{alt.rationale}</p>
                            </div>
                            {alt.id && (
                              <Link
                                to={`/product/${alt.id}`}
                                className="inline-flex shrink-0 items-center gap-1 font-semibold text-violet-700 hover:text-violet-900"
                              >
                                View
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </Link>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Matching CampusCart Listings */}
      {catalogMatches.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-10">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-violet-700">
                CampusCart Inventory
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1120]">
                Listings in Your Budget Range
              </h2>
            </div>
            <Link
              to="/marketplace"
              className="text-sm font-semibold text-violet-700 hover:text-violet-900"
            >
              Browse All →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {catalogMatches.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
