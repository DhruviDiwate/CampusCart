import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Package,
  Heart,
  MessageSquare,
  Plus,
  Trash2,
  CheckCircle2,
  Edit3,
  ExternalLink,
  ShieldCheck,
  Database,
  AlertCircle,
  Send,
} from 'lucide-react';
import { useCampusCart } from '@/context/CampusCartContext';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { formatPrice, formatRelativeDate, getConditionBadgeStyle, cn } from '@/lib/utils';

const VALID_TABS = ['listings', 'saved', 'enquiries'];

export function DashboardPage() {
  const {
    user,
    products,
    savedIds,
    enquiries,
    isSupabaseConfigured,
    isLiveMode,
    signInAsDemoStudent,
    updateListing,
    deleteListing,
    updateEnquiryStatus,
  } = useCampusCart();

  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = VALID_TABS.includes(searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'listings';
  const [activeTab, setActiveTab] = useState(initialTab);

  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [priceError, setPriceError] = useState('');

  const [replyingId, setReplyingId] = useState(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab && VALID_TABS.includes(paramTab)) {
      setActiveTab(paramTab);
    }
  }, [searchParams]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const myListings = products.filter((p) => (user ? p.sellerId === user.id : !p.isSample));
  const savedProducts = products.filter((p) => savedIds.includes(p.id));

  const startPriceEdit = (item) => {
    setPriceError('');
    setEditingId(item.id);
    setEditPrice(String(item.price));
  };

  const savePriceEdit = async (id) => {
    const num = Number(editPrice);
    if (!editPrice || Number.isNaN(num) || num <= 0) {
      setPriceError('Price must be greater than ₹0.');
      return;
    }
    const res = await updateListing(id, { price: num });
    if (res.ok) {
      setEditingId(null);
      setPriceError('');
    }
  };

  const handleSendReply = async (enquiryId) => {
    if (!replyText.trim()) return;
    const res = await updateEnquiryStatus(enquiryId, 'replied', replyText.trim());
    if (res.ok) {
      setReplyingId(null);
      setReplyText('');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Profile & Summary Banner */}
      <div className="rounded-3xl border border-slate-800 bg-[#0B1120] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-600 font-display text-xl font-extrabold text-white">
              {user ? user.name.charAt(0) : 'C'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold">
                  {user ? user.name : 'Student Dashboard (Guest Preview)'}
                </h1>
                <Badge className="border-slate-700 bg-slate-900 text-violet-200">
                  <ShieldCheck className="h-3 w-3" />
                  {user ? (user.isDemo ? 'Demo Sandbox' : 'Verified Student') : 'Guest'}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-slate-300">
                {user
                  ? `${user.email} • ${user.department} (Class of ${user.graduationYear})`
                  : 'Sign in or activate Demo Student mode to sync listings, wishlist, and enquiries.'}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Database className="h-3.5 w-3.5 text-violet-400" />
                {isLiveMode
                  ? 'Connected to live Supabase database'
                  : isSupabaseConfigured
                  ? 'Supabase configured — sign in with a student account for cloud sync'
                  : 'Local Demo Sandbox mode (persists in your browser)'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!user && (
              <Button variant="secondary" onClick={signInAsDemoStudent}>
                Activate Demo Student
              </Button>
            )}
            <Link to="/sell">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Listing
              </Button>
            </Link>
          </div>
        </div>

        {/* Stat Strip */}
        <div className="mt-7 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
          <div>
            <p className="text-xs font-medium text-slate-400">My Listings</p>
            <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
              {myListings.length}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Wishlist</p>
            <p className="mt-1 font-mono text-2xl font-bold text-violet-300 tabular-nums">
              {savedProducts.length}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Enquiries</p>
            <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
              {enquiries.length}
            </p>
          </div>
        </div>
      </div>

      {/* Dashboard Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="mt-8">
        <TabsList>
          <TabsTrigger value="listings">
            <Package className="h-4 w-4" />
            My Listings ({myListings.length})
          </TabsTrigger>
          <TabsTrigger value="saved">
            <Heart className="h-4 w-4" />
            Wishlist ({savedProducts.length})
          </TabsTrigger>
          <TabsTrigger value="enquiries">
            <MessageSquare className="h-4 w-4" />
            Enquiries ({enquiries.length})
          </TabsTrigger>
        </TabsList>

        {/* MY LISTINGS */}
        <TabsContent value="listings">
          {myListings.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center">
              <Package className="mx-auto h-10 w-10 text-slate-400" />
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                You haven&apos;t listed any items yet
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                List a textbook, laptop, or lab kit and manage its status or price right here.
              </p>
              <Link to="/sell" className="mt-5 inline-block">
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create Your First Listing
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {myListings.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-20 w-24 shrink-0 rounded-xl object-cover bg-slate-100"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={item.status === 'sold' ? 'navy' : 'success'}>
                          {item.status === 'sold' ? 'Sold' : 'Active'}
                        </Badge>
                        <span
                          className={cn(
                            'rounded-full border px-2 py-0.5 text-[11px] font-medium',
                            getConditionBadgeStyle(item.condition)
                          )}
                        >
                          {item.condition}
                        </span>
                        <span className="text-xs text-slate-400">
                          {formatRelativeDate(item.createdAt)}
                        </span>
                      </div>
                      <Link
                        to={`/product/${item.id}`}
                        className="mt-1 block font-display text-base font-bold text-slate-900 hover:text-violet-700"
                      >
                        {item.title}
                      </Link>
                      {editingId === item.id ? (
                        <div className="mt-2 space-y-1.5">
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              min="1"
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                              className="h-8 w-28"
                            />
                            <Button size="sm" onClick={() => savePriceEdit(item.id)}>
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setEditingId(null);
                                setPriceError('');
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                          {priceError && (
                            <p className="flex items-center gap-1 text-xs font-medium text-rose-600">
                              <AlertCircle className="h-3.5 w-3.5" />
                              {priceError}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="mt-0.5 font-mono text-base font-bold text-[#0B1120] tabular-nums">
                          {formatPrice(item.price)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => startPriceEdit(item)}
                      className="gap-1.5"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit Price
                    </Button>
                    <Button
                      size="sm"
                      variant={item.status === 'sold' ? 'secondary' : 'navy'}
                      onClick={() =>
                        updateListing(item.id, {
                          status: item.status === 'sold' ? 'active' : 'sold',
                        })
                      }
                      className="gap-1.5"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {item.status === 'sold' ? 'Mark Active' : 'Mark Sold'}
                    </Button>
                    <Link to={`/product/${item.id}`}>
                      <Button size="sm" variant="ghost" aria-label="View product">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteListing(item.id)}
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      aria-label="Delete listing"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* WISHLIST / SAVED PRODUCTS */}
        <TabsContent value="saved">
          {savedProducts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center">
              <Heart className="mx-auto h-10 w-10 text-slate-400" />
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                Your wishlist is empty
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Tap the heart button on any product card to bookmark it for later comparison.
              </p>
              <Link to="/marketplace" className="mt-5 inline-block">
                <Button>Explore Marketplace</Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {savedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </TabsContent>

        {/* ENQUIRIES */}
        <TabsContent value="enquiries">
          {enquiries.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center">
              <MessageSquare className="mx-auto h-10 w-10 text-slate-400" />
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                No campus enquiries yet
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Message a seller on any Product Details page to negotiate or coordinate a campus meetup.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {enquiries.map((enq) => {
                const isIncoming = Boolean(user && enq.sellerId === user.id);
                return (
                  <div
                    key={enq.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={enq.status === 'replied' ? 'success' : 'default'}>
                            {enq.status === 'replied'
                              ? 'Replied'
                              : enq.status === 'closed'
                              ? 'Closed'
                              : 'Pending'}
                          </Badge>
                          <Badge variant="outline">
                            {isIncoming ? `From ${enq.buyerName}` : `To ${enq.sellerName}`}
                          </Badge>
                          {enq.isSample && (
                            <Badge variant="sample" className="text-[10px]">
                              Demo Sample
                            </Badge>
                          )}
                          <span className="text-xs text-slate-400">
                            {formatRelativeDate(enq.createdAt)}
                          </span>
                        </div>
                        <Link
                          to={`/product/${enq.productId}`}
                          className="mt-2 block font-display text-base font-bold text-slate-900 hover:text-violet-700"
                        >
                          {enq.productTitle}
                        </Link>
                        {enq.offerPrice && (
                          <p className="text-xs font-semibold text-violet-700 tabular-nums">
                            Offer: {formatPrice(enq.offerPrice)}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {enq.status !== 'closed' && (
                          <>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setReplyingId(replyingId === enq.id ? null : enq.id);
                                setReplyText(enq.replyNote || '');
                              }}
                            >
                              Reply
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateEnquiryStatus(enq.id, 'closed')}
                            >
                              Mark Closed
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                      &ldquo;{enq.message}&rdquo;
                    </p>

                    {enq.replyNote && (
                      <p className="mt-2 rounded-xl border border-violet-100 bg-[#F7F5FF] p-3 text-xs text-violet-950">
                        <strong>Reply:</strong> {enq.replyNote}
                      </p>
                    )}

                    {replyingId === enq.id && (
                      <div className="mt-3 flex gap-2">
                        <Input
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write a reply or propose a meetup time..."
                          className="flex-1"
                        />
                        <Button size="sm" onClick={() => handleSendReply(enq.id)} className="gap-1.5">
                          <Send className="h-3.5 w-3.5" />
                          Send
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
