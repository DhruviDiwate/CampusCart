import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  Sparkles,
  X,
} from 'lucide-react';
import { useCampusCart } from '@/context/CampusCartContext';
import { CATEGORIES, CONDITIONS, CAMPUS_MEETUP_SPOTS } from '@/data/sampleProducts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Textarea, Select } from '@/components/ui/input';

const CATEGORY_DEFAULT_IMAGES = {
  Laptops: '/images/products/laptop-macbook.jpg',
  Electronics: '/images/products/headphones-sony.jpg',
  'Engineering Kits': '/images/products/arduino-kit.jpg',
  'Books & Notes': '/images/products/textbooks-bundle.jpg',
  Stationery: '/images/products/stationery-set.jpg',
  Accessories: '/images/products/mechanical-keyboard.jpg',
};

export function SellPage() {
  const { user, isSupabaseConfigured, isLiveMode, signInAsDemoStudent, createListing } =
    useCampusCart();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Laptops');
  const [condition, setCondition] = useState('Like New');
  const [price, setPrice] = useState('');
  const [sampleRetailPrice, setSampleRetailPrice] = useState('');
  const [meetupLocation, setMeetupLocation] = useState(CAMPUS_MEETUP_SPOTS[0]);
  const [description, setDescription] = useState('');
  const [specsList, setSpecsList] = useState([
    { key: 'Model / Edition', value: '' },
    { key: 'Included Accessories', value: '' },
  ]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdProduct, setCreatedProduct] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be under 5MB.');
      return;
    }
    setError('');
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview('');
  };

  const addSpecRow = () => {
    setSpecsList((prev) => [...prev, { key: '', value: '' }]);
  };

  const updateSpecRow = (idx, field, val) => {
    setSpecsList((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row))
    );
  };

  const removeSpecRow = (idx) => {
    setSpecsList((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 4) {
      setError('Please enter a clear product title (at least 4 characters).');
      return;
    }
    const numericPrice = Number(price);
    if (!price || Number.isNaN(numericPrice) || numericPrice <= 0) {
      setError('Please enter a valid asking price greater than ₹0.');
      return;
    }
    if (sampleRetailPrice && Number(sampleRetailPrice) < numericPrice) {
      setError('Original reference price should be greater than or equal to asking price.');
      return;
    }
    if (description.trim().length < 15) {
      setError(
        'Please write a short description (at least 15 characters) covering condition and usage.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await createListing(
        {
          title,
          category,
          condition,
          price: numericPrice,
          sampleRetailPrice: sampleRetailPrice ? Number(sampleRetailPrice) : null,
          meetupLocation,
          description,
          specsList,
          imageUrl: CATEGORY_DEFAULT_IMAGES[category] || '/images/products/laptop-macbook.jpg',
        },
        imageFile
      );

      if (!res.ok) {
        setError(res.error || 'Could not publish listing.');
      } else {
        setCreatedProduct(res.product);
      }
    } catch (err) {
      setError(err.message || 'Unexpected error while publishing listing.');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdProduct) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center animate-fade-up">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-extrabold text-[#0B1120]">
          Listing Published to CampusCart!
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          <strong>{createdProduct.title}</strong> is now live in the Marketplace, Recently Listed,
          and your Student Dashboard.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={() => navigate(`/product/${createdProduct.id}`)}>
            View Live Listing
          </Button>
          <Button variant="outline" onClick={() => navigate('/marketplace')}>
            Browse Marketplace
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setCreatedProduct(null);
              setTitle('');
              setPrice('');
              setSampleRetailPrice('');
              setDescription('');
              clearImage();
            }}
          >
            List Another Item
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <Badge className="mb-2">Sell on Campus</Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0B1120]">
            List a Product for Students
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Zero platform fees. Submitted items appear immediately in the Marketplace.
          </p>
        </div>

        <div className="text-xs">
          {isLiveMode ? (
            <Badge variant="success">Live Supabase Sync</Badge>
          ) : !user && isSupabaseConfigured ? (
            <div className="flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-violet-900">
              <Link to="/auth" className="font-bold underline">
                Sign in
              </Link>
              <span>or</span>
              <button
                type="button"
                onClick={signInAsDemoStudent}
                className="font-bold text-violet-700 underline cursor-pointer"
              >
                Use Demo Sandbox
              </button>
            </div>
          ) : (
            <Badge variant="secondary">
              {user ? `Posting as ${user.name}` : 'Local Demo Sandbox'}
            </Badge>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload Section */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-display text-base font-bold text-[#0B1120]">1. Product Photo</h2>
          <p className="mt-1 text-xs text-slate-500">
            Upload a clear photo (PNG, JPG, or WebP up to 5MB). Leave empty to use a clean category
            preview.
          </p>

          <div className="mt-4 grid gap-5 sm:grid-cols-2 sm:items-center">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-200 bg-[#F7F5FF]/70 px-6 py-8 text-center transition-colors hover:border-violet-400 hover:bg-[#F7F5FF]">
              <Upload className="h-8 w-8 text-violet-600" />
              <span className="mt-2 text-sm font-semibold text-slate-800">
                {imageFile ? 'Replace uploaded photo' : 'Click to upload product image'}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                {imageFile ? imageFile.name : 'PNG, JPG or WebP (max 5MB)'}
              </span>
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </label>

            <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              <img
                src={imagePreview || CATEGORY_DEFAULT_IMAGES[category]}
                alt="Preview"
                className="h-full w-full object-cover"
              />
              {imagePreview && (
                <button
                  type="button"
                  onClick={clearImage}
                  className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#0B1120]/80 text-white hover:bg-rose-600 cursor-pointer"
                  aria-label="Remove uploaded image"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#0B1120]/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                <ImageIcon className="h-3 w-3" />
                {imagePreview ? 'Uploaded Photo' : `Default ${category} Preview`}
              </span>
            </div>
          </div>
        </div>

        {/* Core Product Details */}
        <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-display text-base font-bold text-[#0B1120]">
            2. Listing Details &amp; Pricing
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Product Title *
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Dell XPS 13 (16GB RAM / 512GB SSD)"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Category *
              </label>
              <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Condition *
              </label>
              <Select value={condition} onChange={(e) => setCondition(e.target.value)}>
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Asking Price (₹ INR) *
              </label>
              <Input
                type="number"
                min="1"
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g., 1200"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Original Price Paid (Optional ₹)
              </label>
              <Input
                type="number"
                min="1"
                step="1"
                value={sampleRetailPrice}
                onChange={(e) => setSampleRetailPrice(e.target.value)}
                placeholder="e.g., 1800"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Campus Meetup Spot
              </label>
              <Select
                value={meetupLocation}
                onChange={(e) => setMeetupLocation(e.target.value)}
              >
                {CAMPUS_MEETUP_SPOTS.map((spot) => (
                  <option key={spot} value={spot}>
                    {spot}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Description *
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe how long you used it, battery health or wear, included accessories, and ideal courses..."
              rows={4}
              required
            />
          </div>
        </div>

        {/* Technical Specs */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-[#0B1120]">
                3. Specifications (Helps Buyers Compare)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Add specs like RAM, Storage, Edition, ISBN, or Included Sensors.
              </p>
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={addSpecRow} className="gap-1">
              <Plus className="h-3.5 w-3.5" />
              Add Spec
            </Button>
          </div>

          <div className="mt-4 space-y-3">
            {specsList.map((row, idx) => (
              <div key={idx} className="flex items-center gap-2.5">
                <Input
                  value={row.key}
                  onChange={(e) => updateSpecRow(idx, 'key', e.target.value)}
                  placeholder="Spec name (e.g., RAM)"
                  className="flex-1"
                />
                <Input
                  value={row.value}
                  onChange={(e) => updateSpecRow(idx, 'value', e.target.value)}
                  placeholder="Value (e.g., 16GB DDR5)"
                  className="flex-1"
                />
                <button
                  type="button"
                  onClick={() => removeSpecRow(idx)}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  aria-label="Remove spec row"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-violet-200 bg-[#F7F5FF] p-5 sm:flex-row">
          <div className="flex items-center gap-2.5 text-xs text-slate-600">
            <Sparkles className="h-4 w-4 shrink-0 text-violet-600" />
            <span>Your listing will appear immediately in Marketplace, Compare, and Dashboard.</span>
          </div>
          <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto px-8">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Publishing...
              </>
            ) : (
              'Publish Listing'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
