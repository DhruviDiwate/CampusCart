import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Scale,
  Sparkles,
  ShieldCheck,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  PackageX,
} from 'lucide-react';
import { useCampusCart } from '@/context/CampusCartContext';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Textarea } from '@/components/ui/input';
import { formatPrice, formatRelativeDate, getConditionBadgeStyle, cn } from '@/lib/utils';

export function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    user,
    isSupabaseConfigured,
    products,
    savedIds,
    compareIds,
    toggleSave,
    toggleCompare,
    sendEnquiry,
  } = useCampusCart();

  const product = products.find((p) => p.id === id);

  const [message, setMessage] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [sending, setSending] = useState(false);
  const [enquirySent, setEnquirySent] = useState(false);
  const [enquiryError, setEnquiryError] = useState('');

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
          <PackageX className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-[#0B1120]">Listing Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This listing may have been removed by the seller or the link is incorrect.
        </p>
        <Link to="/marketplace" className="mt-6 inline-block">
          <Button>Back to Marketplace</Button>
        </Link>
      </div>
    );
  }

  const isSaved = savedIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const specEntries = Object.entries(product.specs || {});
  const isOwnListing = Boolean(user && product.sellerId === user.id);

  const affordableAlternatives = products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.status !== 'sold' &&
        (p.category === product.category || p.price < product.price) &&
        p.price <= product.price * 1.15
    )
    .sort((a, b) => a.price - b.price)
    .slice(0, 3);

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setEnquiryError('');
    setEnquirySent(false);

    if (message.trim().length < 8) {
      setEnquiryError('Please write a short message (at least 8 characters) to the seller.');
      return;
    }

    if (offerPrice && Number(offerPrice) <= 0) {
      setEnquiryError('Offer price must be greater than ₹0.');
      return;
    }

    setSending(true);
    try {
      const res = await sendEnquiry({
        product,
        message,
        offerPrice: offerPrice ? Number(offerPrice) : null,
      });
      if (!res.ok) {
        setEnquiryError(res.error || 'Could not send enquiry.');
      } else {
        setEnquirySent(true);
        setMessage('');
        setOfferPrice('');
      }
    } catch (err) {
      setEnquiryError(err.message || 'Could not send enquiry.');
    } finally {
      setSending(false);
    }
  };

  const handleEvaluateWithAI = () => {
    const specSummary = specEntries.map(([k, v]) => `${k}: ${v}`).join(', ');
    navigate('/ai-evaluator', {
      state: {
        prefill: {
          productName: product.title,
          category: product.category,
          condition: product.condition,
          askingPrice: product.price,
          budget: Math.round(product.price * 1.1),
          intendedUsage: `College ${product.category.toLowerCase()} needs and daily coursework`,
          specs: specSummary || product.description,
          sourceListingMeta: {
            id: product.id,
            title: product.title,
            isSample: Boolean(product.isSample),
          },
        },
      },
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-violet-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Marketplace
        </Link>
        <span>/</span>
        <Link
          to={`/marketplace?category=${encodeURIComponent(product.category)}`}
          className="hover:text-violet-700"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="truncate text-slate-400 max-w-[260px]">{product.title}</span>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Product Image & Specs */}
        <div className="space-y-6 lg:col-span-7">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 shadow-xs">
            <img
              src={product.imageUrl}
              alt={product.title}
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <span
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-sm',
                  getConditionBadgeStyle(product.condition)
                )}
              >
                {product.condition}
              </span>
              {product.isSample ? (
                <Badge variant="sample" className="backdrop-blur-sm">
                  Demo Sample Listing
                </Badge>
              ) : (
                <Badge variant="navy">Student Listing</Badge>
              )}
              {product.status === 'sold' && <Badge variant="navy">Marked Sold</Badge>}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#0B1120]">About This Item</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {product.description}
            </p>
          </div>

          {specEntries.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#0B1120]">
                Technical Specifications
              </h2>
              <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-100">
                {specEntries.map(([key, val]) => (
                  <div
                    key={key}
                    className="flex flex-col justify-between gap-1 px-4 py-3 text-sm sm:flex-row sm:items-center"
                  >
                    <span className="font-medium text-slate-500">{key}</span>
                    <span className="font-semibold text-slate-900">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Pricing, Seller & Enquiry */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <Badge>{product.category}</Badge>
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                Posted {formatRelativeDate(product.createdAt)}
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#0B1120] sm:text-3xl">
              {product.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-3xl font-extrabold text-[#0B1120] tabular-nums">
                {formatPrice(product.price)}
              </span>
              {product.sampleRetailPrice && product.sampleRetailPrice > product.price && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-400 line-through tabular-nums">
                    {formatPrice(product.sampleRetailPrice)}
                  </span>
                  <Badge variant="success">
                    Save {Math.round((1 - product.price / product.sampleRetailPrice) * 100)}% vs
                    indicative demo ref
                  </Badge>
                </div>
              )}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button
                variant={isSaved ? 'default' : 'outline'}
                onClick={() => toggleSave(product.id)}
                className="gap-2"
              >
                <Heart className={cn('h-4 w-4', isSaved && 'fill-current')} />
                {isSaved ? 'In Wishlist' : 'Add to Wishlist'}
              </Button>
              <Button
                variant={isCompared ? 'navy' : 'outline'}
                onClick={() => toggleCompare(product.id)}
                className="gap-2"
              >
                <Scale className="h-4 w-4" />
                {isCompared ? 'In Compare' : 'Compare'}
              </Button>
            </div>

            <Button
              variant="secondary"
              onClick={handleEvaluateWithAI}
              className="mt-3 w-full gap-2"
            >
              <Sparkles className="h-4 w-4" />
              Evaluate Deal with CampusCart AI
            </Button>

            {/* Seller Card */}
            <div className="mt-6 rounded-2xl border border-violet-100 bg-[#F7F5FF] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0B1120] font-display text-sm font-bold text-white">
                    {product.sellerName.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{product.sellerName}</p>
                    <p className="text-xs text-slate-500">{product.sellerDepartment}</p>
                  </div>
                </div>
                <Badge className="gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  {product.sellerBadge}
                </Badge>
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-violet-200/60 pt-3 text-xs text-slate-600">
                <MapPin className="h-4 w-4 shrink-0 text-violet-600" />
                <span>
                  Preferred meetup: <strong>{product.meetupLocation}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Send Enquiry Form */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#0B1120]">
              Message Seller / Make an Offer
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Enquiries appear in your Student Dashboard under Enquiries.
            </p>

            {isSupabaseConfigured && !user && (
              <div className="mt-3 rounded-xl border border-violet-200 bg-violet-50 p-3 text-xs text-violet-900">
                <Link to="/auth" className="font-bold underline">
                  Sign in
                </Link>{' '}
                with your campus account to send an enquiry.
              </div>
            )}

            {isOwnListing && (
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                This is your own listing. Manage price or status from your{' '}
                <Link to="/dashboard" className="font-semibold text-violet-700 underline">
                  Student Dashboard
                </Link>
                .
              </div>
            )}

            {enquirySent && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-semibold">Enquiry sent to {product.sellerName}!</p>
                  <Link
                    to="/dashboard?tab=enquiries"
                    className="mt-1 inline-block text-xs font-semibold text-emerald-700 underline"
                  >
                    View in Student Dashboard →
                  </Link>
                </div>
              </div>
            )}

            {enquiryError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {enquiryError}
              </div>
            )}

            <form onSubmit={handleEnquirySubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Optional Offer Price (₹)
                </label>
                <Input
                  type="number"
                  min="1"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  placeholder={`Asking ${formatPrice(product.price)}`}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Your Message
                </label>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Hi ${product.sellerName.split(' ')[0]}, is this still available? Could we meet at ${product.meetupLocation}?`}
                  rows={3}
                />
              </div>
              <Button
                type="submit"
                disabled={sending || product.status === 'sold' || isOwnListing}
                className="w-full gap-2"
              >
                {sending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    {product.status === 'sold'
                      ? 'Item Marked Sold'
                      : isOwnListing
                      ? 'Your Own Listing'
                      : 'Send Campus Enquiry'}
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Affordable Alternatives */}
      {affordableAlternatives.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-10">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-violet-700">
                Budget Discovery
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1120]">
                Affordable Alternatives on Campus
              </h2>
            </div>
            <Link
              to="/compare"
              className="text-sm font-semibold text-violet-700 hover:text-violet-900"
            >
              Compare Side-by-Side →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {affordableAlternatives.map((alt) => (
              <ProductCard key={alt.id} product={alt} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
