import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { CampusCartProvider } from '@/context/CampusCartContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ToastContainer } from '@/components/layout/ToastContainer';
import { CompareFloatingBar } from '@/components/marketplace/CompareFloatingBar';
import { Button } from '@/components/ui/button';

import { HomePage } from '@/pages/HomePage';
import { MarketplacePage } from '@/pages/MarketplacePage';
import { ProductDetailsPage } from '@/pages/ProductDetailsPage';
import { SellPage } from '@/pages/SellPage';
import { ComparePage } from '@/pages/ComparePage';
import { AiEvaluatorPage } from '@/pages/AiEvaluatorPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { AuthPage } from '@/pages/AuthPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-violet-700">
        404 • Page Not Found
      </p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0B1120]">
        We couldn&apos;t find that campus page
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        The link may be outdated or mistyped. Jump back to the Marketplace or Home page.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/">
          <Button variant="navy">Go Home</Button>
        </Link>
        <Link to="/marketplace">
          <Button>Browse Marketplace</Button>
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <CampusCartProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col bg-white text-slate-900">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/marketplace" element={<MarketplacePage />} />
              <Route path="/product/:id" element={<ProductDetailsPage />} />
              <Route path="/sell" element={<SellPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/ai-evaluator" element={<AiEvaluatorPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
          <CompareFloatingBar />
          <ToastContainer />
        </div>
      </BrowserRouter>
    </CampusCartProvider>
  );
}
