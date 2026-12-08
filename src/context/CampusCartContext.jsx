import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { SAMPLE_PRODUCTS } from '@/data/sampleProducts';

const CampusCartContext = createContext(null);

const STORAGE_KEYS = {
  USER: 'campuscart_user_v1',
  ACCOUNTS: 'campuscart_accounts_v1',
  CUSTOM_PRODUCTS: 'campuscart_custom_products_v1',
  SAVED_IDS: 'campuscart_saved_ids_v1',
  COMPARE_IDS: 'campuscart_compare_ids_v1',
  ENQUIRIES: 'campuscart_enquiries_v1',
};

const DEMO_STUDENT_PROFILE = {
  id: 'demo-student-001',
  name: 'Alex Rivera',
  email: 'alex.rivera@campus.edu',
  department: 'Computer Science',
  graduationYear: '2027',
  campusName: 'Main Campus',
  isDemo: true,
};

const SEEDED_SAMPLE_ENQUIRIES = [
  {
    id: 'sample-enq-1',
    productId: 'sample-macbook-air-m2',
    productTitle: 'MacBook Air 13" M2 (16GB / 512GB)',
    buyerId: 'demo-student-001',
    buyerName: 'Alex Rivera',
    buyerEmail: 'alex.rivera@campus.edu',
    sellerId: 'sample-seller-1',
    sellerName: 'Aarav Mehta',
    message:
      'Hi Aarav! Could I check the battery cycle count at the Engineering Quad Bench tomorrow at 2pm?',
    offerPrice: 65000,
    status: 'replied',
    replyNote: 'Sure! I will bring the original 35W charger and box too.',
    isSample: true,
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
  },
];

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = String(reader.result);
      // Compress large images on canvas so localStorage sandbox persistence stays well below quota
      const img = new Image();
      img.onload = () => {
        const maxWidth = 960;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function mapSupabaseProduct(row) {
  return {
    id: row.id,
    title: row.title,
    price: Number(row.price),
    sampleRetailPrice: row.sample_retail_price ? Number(row.sample_retail_price) : null,
    category: row.category,
    condition: row.condition,
    sellerId: row.seller_id,
    sellerName: row.seller_name,
    sellerDepartment: row.seller_department || 'Verified Campus Student',
    sellerBadge: row.seller_badge || 'Verified .edu',
    meetupLocation: row.meetup_location || 'Student Union Atrium',
    imageUrl: row.image_url || '/images/products/laptop-macbook.jpg',
    description: row.description,
    specs: row.specs || {},
    featured: Boolean(row.featured),
    isSample: Boolean(row.is_sample),
    status: row.status || 'active',
    createdAt: row.created_at,
  };
}

function mapSupabaseEnquiry(e) {
  return {
    id: e.id,
    productId: e.product_id,
    productTitle: e.product_title,
    buyerId: e.buyer_id,
    buyerName: e.buyer_name,
    buyerEmail: e.buyer_email,
    sellerId: e.seller_id,
    sellerName: e.seller_name,
    message: e.message,
    offerPrice: e.offer_price ? Number(e.offer_price) : null,
    status: e.status,
    replyNote: e.reply_note || '',
    createdAt: e.created_at,
    isSample: false,
  };
}

export function CampusCartProvider({ children }) {
  const [user, setUser] = useState(() => readJsonStorage(STORAGE_KEYS.USER, null));
  const [customProducts, setCustomProducts] = useState(() =>
    readJsonStorage(STORAGE_KEYS.CUSTOM_PRODUCTS, [])
  );
  const [remoteProducts, setRemoteProducts] = useState([]);
  const [savedIds, setSavedIds] = useState(() =>
    readJsonStorage(STORAGE_KEYS.SAVED_IDS, ['sample-macbook-air-m2', 'sample-arduino-ee-kit'])
  );
  const [compareIds, setCompareIds] = useState(() =>
    readJsonStorage(STORAGE_KEYS.COMPARE_IDS, ['sample-macbook-air-m2', 'sample-thinkpad-x1'])
  );
  const [enquiries, setEnquiries] = useState(() =>
    readJsonStorage(STORAGE_KEYS.ENQUIRIES, SEEDED_SAMPLE_ENQUIRIES)
  );
  const [loadingProducts, setLoadingProducts] = useState(isSupabaseConfigured);
  const [backendError, setBackendError] = useState('');
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadSupabaseUserData = useCallback(async (authUser) => {
    if (!supabase || !authUser) return null;

    const [{ data: profile }, { data: savedRows, error: savedErr }, { data: enqRows, error: enqErr }] =
      await Promise.all([
        supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
        supabase.from('saved_products').select('product_id').eq('user_id', authUser.id),
        supabase
          .from('enquiries')
          .select('*')
          .or(`buyer_id.eq.${authUser.id},seller_id.eq.${authUser.id}`)
          .order('created_at', { ascending: false }),
      ]);

    const mappedUser = {
      id: authUser.id,
      name:
        profile?.full_name ||
        authUser.user_metadata?.full_name ||
        authUser.email.split('@')[0],
      email: authUser.email,
      department: profile?.department || authUser.user_metadata?.department || 'Engineering',
      graduationYear: profile?.graduation_year || authUser.user_metadata?.graduation_year || '2027',
      campusName: profile?.campus_name || 'Main Campus',
      isDemo: false,
    };

    setUser(mappedUser);
    writeJsonStorage(STORAGE_KEYS.USER, mappedUser);

    if (!savedErr && Array.isArray(savedRows)) {
      setSavedIds(savedRows.map((r) => r.product_id));
    }
    if (!enqErr && Array.isArray(enqRows)) {
      setEnquiries(enqRows.map(mapSupabaseEnquiry));
    }

    return mappedUser;
  }, []);

  // Load Supabase session & products if configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoadingProducts(false);
      return;
    }

    let mounted = true;

    async function bootstrapSupabase() {
      setLoadingProducts(true);
      setBackendError('');
      try {
        const [{ data: sessionData, error: sessionErr }, { data: productsData, error: prodErr }] =
          await Promise.all([
            supabase.auth.getSession(),
            supabase.from('products').select('*').order('created_at', { ascending: false }),
          ]);

        if (!mounted) return;

        if (sessionErr) {
          setBackendError(`Supabase session check failed: ${sessionErr.message}`);
        }

        if (prodErr) {
          setBackendError(`Unable to load Supabase listings: ${prodErr.message}`);
        } else if (Array.isArray(productsData)) {
          setRemoteProducts(productsData.map(mapSupabaseProduct));
        }

        const authUser = sessionData?.session?.user;
        if (authUser) {
          await loadSupabaseUserData(authUser);
        }
      } catch (err) {
        if (mounted) {
          setBackendError(err.message || 'Failed to connect to Supabase.');
        }
      } finally {
        if (mounted) setLoadingProducts(false);
      }
    }

    bootstrapSupabase();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        if (!readJsonStorage(STORAGE_KEYS.USER, null)?.isDemo) {
          setUser(null);
          writeJsonStorage(STORAGE_KEYS.USER, null);
        }
      } else if (event === 'SIGNED_IN' && session?.user) {
        loadSupabaseUserData(session.user);
      }
    });

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [loadSupabaseUserData]);

  // Persist local sandbox state
  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.CUSTOM_PRODUCTS, customProducts);
  }, [customProducts]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.SAVED_IDS, savedIds);
  }, [savedIds]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.COMPARE_IDS, compareIds);
  }, [compareIds]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.ENQUIRIES, enquiries);
  }, [enquiries]);

  // Combined products list (newest user/remote listings + sample catalog)
  const products = useMemo(() => {
    const merged = [...customProducts, ...remoteProducts];
    const existingIds = new Set(merged.map((p) => p.id));
    const samples = SAMPLE_PRODUCTS.filter((p) => !existingIds.has(p.id));
    return [...merged, ...samples].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [customProducts, remoteProducts]);

  const isLiveMode = Boolean(isSupabaseConfigured && user && !user.isDemo);

  const signInAsDemoStudent = useCallback(() => {
    setUser(DEMO_STUDENT_PROFILE);
    writeJsonStorage(STORAGE_KEYS.USER, DEMO_STUDENT_PROFILE);
    notify('Signed in to Demo Sandbox (Alex Rivera)');
    return { ok: true, user: DEMO_STUDENT_PROFILE };
  }, [notify]);

  const signIn = useCallback(
    async ({ email, password }) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        return { ok: false, error: 'Please enter both email and password.' };
      }

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) return { ok: false, error: error.message };
        if (!data?.user) {
          return { ok: false, error: 'Sign-in succeeded without a valid user session.' };
        }
        const loggedUser = await loadSupabaseUserData(data.user);
        notify(`Welcome back, ${loggedUser.name}!`);
        return { ok: true, user: loggedUser };
      }

      // Local sandbox auth
      const accounts = readJsonStorage(STORAGE_KEYS.ACCOUNTS, []);
      const existing = accounts.find((acc) => acc.email === cleanEmail);
      if (existing) {
        if (existing.password !== password) {
          return { ok: false, error: 'Incorrect password for this sandbox account.' };
        }
        const { password: _pw, ...safeUser } = existing;
        setUser(safeUser);
        writeJsonStorage(STORAGE_KEYS.USER, safeUser);
        notify(`Welcome back, ${safeUser.name}!`);
        return { ok: true, user: safeUser };
      }

      if (cleanEmail === DEMO_STUDENT_PROFILE.email) {
        return signInAsDemoStudent();
      }

      return {
        ok: false,
        error:
          'No sandbox account found for this email. Create an account or use Continue as Demo Student.',
      };
    },
    [notify, signInAsDemoStudent, loadSupabaseUserData]
  );

  const signUp = useCallback(
    async ({ name, email, password, department, graduationYear }) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!name.trim() || !cleanEmail || password.length < 6) {
        return {
          ok: false,
          error: 'Full name, valid email, and a password of at least 6 characters are required.',
        };
      }

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: name.trim(),
              department: department || 'Computer Science',
              graduation_year: graduationYear || '2027',
            },
          },
        });
        if (error) return { ok: false, error: error.message };

        // If email confirmation is required, session is null until verified
        if (!data.session) {
          return {
            ok: true,
            requiresEmailConfirmation: true,
            message:
              'Account created! Please check your email inbox and confirm your address before signing in.',
          };
        }

        if (data.user) {
          const { error: profileErr } = await supabase.from('profiles').upsert({
            id: data.user.id,
            full_name: name.trim(),
            campus_email: cleanEmail,
            department: department || 'Computer Science',
            graduation_year: graduationYear || '2027',
          });
          if (profileErr) {
            return { ok: false, error: `Profile setup failed: ${profileErr.message}` };
          }

          const newUser = await loadSupabaseUserData(data.user);
          notify('CampusCart account created!');
          return { ok: true, user: newUser };
        }
      }

      const accounts = readJsonStorage(STORAGE_KEYS.ACCOUNTS, []);
      if (accounts.some((a) => a.email === cleanEmail)) {
        return { ok: false, error: 'An account with this email already exists. Please sign in.' };
      }

      const newUser = {
        id: `student-${Date.now()}`,
        name: name.trim(),
        email: cleanEmail,
        department: department || 'Computer Science',
        graduationYear: graduationYear || '2027',
        campusName: 'Main Campus',
        isDemo: true,
      };
      writeJsonStorage(STORAGE_KEYS.ACCOUNTS, [...accounts, { ...newUser, password }]);
      setUser(newUser);
      writeJsonStorage(STORAGE_KEYS.USER, newUser);
      notify(`Welcome to CampusCart, ${newUser.name}!`);
      return { ok: true, user: newUser };
    },
    [notify, loadSupabaseUserData]
  );

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase && user && !user.isDemo) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        notify(`Sign out failed: ${error.message}`, 'error');
        return { ok: false, error: error.message };
      }
      setSavedIds([]);
      setEnquiries([]);
    }
    setUser(null);
    writeJsonStorage(STORAGE_KEYS.USER, null);
    notify('Signed out successfully', 'info');
    return { ok: true };
  }, [notify, user]);

  const createListing = useCallback(
    async (formValues, imageFile) => {
      if (isSupabaseConfigured && !user) {
        return {
          ok: false,
          error: 'Please sign in with your campus account (or activate Demo Sandbox) to publish.',
        };
      }

      const activeUser = user || DEMO_STUDENT_PROFILE;
      if (!user) {
        setUser(DEMO_STUDENT_PROFILE);
        writeJsonStorage(STORAGE_KEYS.USER, DEMO_STUDENT_PROFILE);
      }

      let resolvedImageUrl = formValues.imageUrl || '/images/products/laptop-macbook.jpg';

      if (imageFile) {
        if (isSupabaseConfigured && supabase && !activeUser.isDemo) {
          const ext = (imageFile.name.split('.').pop() || 'jpg').toLowerCase();
          const filePath = `${activeUser.id}/${Date.now()}.${ext}`;
          const { error: uploadErr } = await supabase.storage
            .from('product-images')
            .upload(filePath, imageFile, { upsert: false });

          if (uploadErr) {
            return {
              ok: false,
              error: `Image upload failed: ${uploadErr.message}. Check Storage bucket policies.`,
            };
          }

          const { data: pub } = supabase.storage.from('product-images').getPublicUrl(filePath);
          resolvedImageUrl = pub.publicUrl;
        } else {
          resolvedImageUrl = await fileToDataUrl(imageFile);
        }
      }

      const parsedSpecs = {};
      if (Array.isArray(formValues.specsList)) {
        formValues.specsList.forEach(({ key, value }) => {
          if (key?.trim() && value?.trim()) {
            parsedSpecs[key.trim()] = value.trim();
          }
        });
      }

      const newProductPayload = {
        id: `listing-${Date.now()}`,
        title: formValues.title.trim(),
        price: Number(formValues.price),
        sampleRetailPrice: formValues.sampleRetailPrice
          ? Number(formValues.sampleRetailPrice)
          : null,
        category: formValues.category,
        condition: formValues.condition,
        sellerId: activeUser.id,
        sellerName: activeUser.name,
        sellerDepartment: `${activeUser.department} • Class of ${activeUser.graduationYear}`,
        sellerBadge: activeUser.email.endsWith('.edu') ? 'Verified .edu' : 'Campus Member',
        meetupLocation: formValues.meetupLocation || 'Student Union Coffee Lounge',
        imageUrl: resolvedImageUrl,
        description: formValues.description.trim(),
        specs: parsedSpecs,
        featured: false,
        isSample: false,
        status: 'active',
        createdAt: new Date().toISOString(),
      };

      if (isSupabaseConfigured && supabase && !activeUser.isDemo) {
        const { data, error } = await supabase
          .from('products')
          .insert({
            seller_id: activeUser.id,
            seller_name: activeUser.name,
            seller_department: newProductPayload.sellerDepartment,
            seller_badge: newProductPayload.sellerBadge,
            title: newProductPayload.title,
            description: newProductPayload.description,
            price: newProductPayload.price,
            sample_retail_price: newProductPayload.sampleRetailPrice,
            category: newProductPayload.category,
            condition: newProductPayload.condition,
            meetup_location: newProductPayload.meetupLocation,
            image_url: newProductPayload.imageUrl,
            specs: parsedSpecs,
            status: 'active',
            featured: false,
            is_sample: false,
          })
          .select()
          .single();

        if (error) {
          return { ok: false, error: `Could not save listing: ${error.message}` };
        }
        const mapped = mapSupabaseProduct(data);
        setRemoteProducts((prev) => [mapped, ...prev]);
        notify('Listing published to Supabase Marketplace!');
        return { ok: true, product: mapped };
      }

      setCustomProducts((prev) => [newProductPayload, ...prev]);
      notify('Listing published to Demo Marketplace!');
      return { ok: true, product: newProductPayload };
    },
    [user, notify]
  );

  const updateListing = useCallback(
    async (id, updates) => {
      const isRemote = remoteProducts.some((p) => p.id === id);
      if (isRemote && isSupabaseConfigured && supabase && user && !user.isDemo) {
        const { error } = await supabase.from('products').update(updates).eq('id', id);
        if (error) {
          notify(`Update failed: ${error.message}`, 'error');
          return { ok: false, error: error.message };
        }
        setRemoteProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
        notify('Listing updated');
        return { ok: true };
      }

      setCustomProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
      notify('Listing updated');
      return { ok: true };
    },
    [user, remoteProducts, notify]
  );

  const deleteListing = useCallback(
    async (id) => {
      const isRemote = remoteProducts.some((p) => p.id === id);
      if (isRemote && isSupabaseConfigured && supabase && user && !user.isDemo) {
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) {
          notify(`Delete failed: ${error.message}`, 'error');
          return { ok: false, error: error.message };
        }
        setRemoteProducts((prev) => prev.filter((p) => p.id !== id));
      } else {
        setCustomProducts((prev) => prev.filter((p) => p.id !== id));
      }

      setCompareIds((prev) => prev.filter((cid) => cid !== id));
      setSavedIds((prev) => prev.filter((sid) => sid !== id));
      notify('Listing removed', 'info');
      return { ok: true };
    },
    [user, remoteProducts, notify]
  );

  const toggleSave = useCallback(
    async (productId) => {
      const exists = savedIds.includes(productId);
      const previous = savedIds;
      const next = exists ? savedIds.filter((id) => id !== productId) : [productId, ...savedIds];
      setSavedIds(next);

      if (isSupabaseConfigured && supabase && user && !user.isDemo) {
        const { error } = exists
          ? await supabase
              .from('saved_products')
              .delete()
              .eq('user_id', user.id)
              .eq('product_id', productId)
          : await supabase
              .from('saved_products')
              .insert({ user_id: user.id, product_id: productId });

        if (error) {
          setSavedIds(previous);
          notify(`Could not update wishlist: ${error.message}`, 'error');
          return { ok: false, error: error.message };
        }
      }

      notify(exists ? 'Removed from Wishlist' : 'Added to Wishlist');
      return { ok: true };
    },
    [savedIds, user, notify]
  );

  const toggleCompare = useCallback(
    (productId) => {
      if (compareIds.includes(productId)) {
        setCompareIds((prev) => prev.filter((id) => id !== productId));
        notify('Removed from comparison', 'info');
        return;
      }
      if (compareIds.length >= 4) {
        notify('You can compare up to 4 products at a time.', 'error');
        return;
      }
      setCompareIds((prev) => (prev.includes(productId) || prev.length >= 4 ? prev : [...prev, productId]));
      notify(`Added to Compare (${compareIds.length + 1}/4)`);
    },
    [compareIds, notify]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    notify('Cleared comparison list', 'info');
  }, [notify]);

  const sendEnquiry = useCallback(
    async ({ product, message, offerPrice }) => {
      if (isSupabaseConfigured && !user) {
        return {
          ok: false,
          error: 'Please sign in with your campus account (or activate Demo Sandbox) to message sellers.',
        };
      }

      const sender = user || DEMO_STUDENT_PROFILE;
      if (!user) {
        setUser(DEMO_STUDENT_PROFILE);
        writeJsonStorage(STORAGE_KEYS.USER, DEMO_STUDENT_PROFILE);
      }

      const newEnquiry = {
        id: `enq-${Date.now()}`,
        productId: product.id,
        productTitle: product.title,
        buyerId: sender.id,
        buyerName: sender.name,
        buyerEmail: sender.email,
        sellerId: product.sellerId,
        sellerName: product.sellerName,
        message: message.trim(),
        offerPrice: offerPrice ? Number(offerPrice) : null,
        status: 'pending',
        replyNote: '',
        isSample: false,
        createdAt: new Date().toISOString(),
      };

      if (isSupabaseConfigured && supabase && !sender.isDemo) {
        const { data, error } = await supabase
          .from('enquiries')
          .insert({
            product_id: String(product.id),
            product_title: product.title,
            buyer_id: sender.id,
            buyer_name: sender.name,
            buyer_email: sender.email,
            seller_id: String(product.sellerId || ''),
            seller_name: product.sellerName,
            message: newEnquiry.message,
            offer_price: newEnquiry.offerPrice,
            status: 'pending',
          })
          .select()
          .single();

        if (error) {
          return { ok: false, error: `Could not send enquiry: ${error.message}` };
        }
        if (data) {
          newEnquiry.id = data.id;
        }
      }

      setEnquiries((prev) => [newEnquiry, ...prev]);
      notify(`Enquiry sent to ${product.sellerName}!`);
      return { ok: true, enquiry: newEnquiry };
    },
    [user, notify]
  );

  const updateEnquiryStatus = useCallback(
    async (enquiryId, status, replyNote = '') => {
      const target = enquiries.find((e) => e.id === enquiryId);
      if (
        target &&
        !target.isSample &&
        isSupabaseConfigured &&
        supabase &&
        user &&
        !user.isDemo
      ) {
        const payload = replyNote ? { status, reply_note: replyNote } : { status };
        const { error } = await supabase.from('enquiries').update(payload).eq('id', enquiryId);
        if (error) {
          notify(`Failed to update enquiry: ${error.message}`, 'error');
          return { ok: false, error: error.message };
        }
      }

      setEnquiries((prev) =>
        prev.map((e) =>
          e.id === enquiryId
            ? { ...e, status, ...(replyNote ? { replyNote } : {}) }
            : e
        )
      );
      notify('Enquiry updated');
      return { ok: true };
    },
    [user, enquiries, notify]
  );

  const value = {
    user,
    products,
    loadingProducts,
    backendError,
    savedIds,
    compareIds,
    enquiries,
    toasts,
    isSupabaseConfigured,
    isLiveMode,
    notify,
    dismissToast,
    signIn,
    signUp,
    signInAsDemoStudent,
    signOut,
    createListing,
    updateListing,
    deleteListing,
    toggleSave,
    toggleCompare,
    clearCompare,
    sendEnquiry,
    updateEnquiryStatus,
  };

  return <CampusCartContext.Provider value={value}>{children}</CampusCartContext.Provider>;
}

export function useCampusCart() {
  const ctx = useContext(CampusCartContext);
  if (!ctx) throw new Error('useCampusCart must be used within CampusCartProvider');
  return ctx;
}
