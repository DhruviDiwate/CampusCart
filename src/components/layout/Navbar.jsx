import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Scale,
  Heart,
  Plus,
  LayoutDashboard,
  LogIn,
  Menu,
  X,
  ShoppingBag,
  LogOut,
  Search,
} from 'lucide-react';
import { useCampusCart } from '@/context/CampusCartContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function CampusCartLogo({ light = false }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group shrink-0">
      <div
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105',
          light
            ? 'border-white/15 bg-violet-600 text-white'
            : 'border-slate-900/10 bg-[#0B1120] text-white shadow-xs'
        )}
      >
        <ShoppingBag className="h-4 w-4" strokeWidth={2.2} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display text-lg font-extrabold tracking-tight',
            light ? 'text-white' : 'text-[#0B1120]'
          )}
        >
          Campus<span className={light ? 'text-violet-300' : 'text-violet-600'}>Cart</span>
        </span>
        <span
          className={cn(
            'mt-0.5 text-[10px] font-semibold tracking-wider uppercase',
            light ? 'text-slate-400' : 'text-slate-400'
          )}
        >
          Student Marketplace
        </span>
      </div>
    </Link>
  );
}

export function Navbar() {
  const { user, compareIds, savedIds, signOut, isLiveMode } = useCampusCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: 'Home', end: true },
    { to: '/marketplace', label: 'Marketplace' },
    { to: '/compare', label: 'Compare', count: compareIds.length, icon: Scale },
    { to: '/ai-evaluator', label: 'AI Evaluator', icon: Sparkles },
  ];

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-7">
          <CampusCartLogo />

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-violet-50 text-violet-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-950'
                    )
                  }
                >
                  {Icon && <Icon className="h-3.5 w-3.5" />}
                  <span>{item.label}</span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span className="ml-0.5 rounded-full bg-violet-600 px-1.5 py-0.2 text-[11px] font-semibold text-white tabular-nums">
                      {item.count}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            to="/marketplace"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-900 transition-colors"
            title="Search Marketplace"
            aria-label="Search Marketplace"
          >
            <Search className="h-4 w-4" />
          </Link>

          <Link
            to="/dashboard?tab=saved"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-violet-300 hover:bg-violet-50/50 transition-colors"
            title="Wishlist / Saved Products"
            aria-label="Wishlist"
          >
            <Heart className="h-4 w-4 text-violet-600" />
            <span className="font-mono tabular-nums">{savedIds.length}</span>
          </Link>

          <Link to="/sell">
            <Button variant="secondary" size="sm" className="h-9 gap-1.5 px-3.5">
              <Plus className="h-4 w-4" />
              Sell Item
            </Button>
          </Link>

          {user ? (
            <div className="flex items-center gap-2 pl-1">
              <Link to="/dashboard">
                <Button variant="navy" size="sm" className="h-9 gap-2 px-3.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-violet-500 text-[10px] font-bold text-white">
                    {user.name.charAt(0)}
                  </span>
                  <span className="max-w-[96px] truncate">{user.name.split(' ')[0]}</span>
                  {!isLiveMode && (
                    <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-medium text-violet-200">
                      Demo
                    </span>
                  )}
                </Button>
              </Link>
              <button
                onClick={handleSignOut}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link to="/auth">
              <Button variant="navy" size="sm" className="h-9 gap-1.5 px-4">
                <LogIn className="h-4 w-4" />
                Sign In
              </Button>
            </Link>
          )}
        </div>

        {/* Tablet/Mobile Quick Actions + Hamburger */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/dashboard?tab=saved"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"
            aria-label="Wishlist"
          >
            <Heart className="h-4 w-4 text-violet-600" />
            <span className="font-mono">{savedIds.length}</span>
          </Link>
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden animate-fade-up">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium',
                      isActive
                        ? 'bg-violet-50 text-violet-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    )
                  }
                >
                  <span className="flex items-center gap-2.5">
                    {Icon && <Icon className="h-4 w-4" />}
                    {item.label}
                  </span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span className="rounded-full bg-violet-600 px-2 py-0.5 text-xs font-semibold text-white">
                      {item.count}
                    </span>
                  )}
                </NavLink>
              );
            })}
            <NavLink
              to="/sell"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium',
                  isActive ? 'bg-violet-50 text-violet-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                )
              }
            >
              <Plus className="h-4 w-4 text-violet-600" />
              Sell a Product
            </NavLink>
            <NavLink
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium',
                  isActive ? 'bg-violet-50 text-violet-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                )
              }
            >
              <span className="flex items-center gap-2.5">
                <LayoutDashboard className="h-4 w-4 text-violet-600" />
                Student Dashboard
              </span>
              <span className="text-xs text-slate-500">{savedIds.length} in wishlist</span>
            </NavLink>
          </nav>

          <div className="mt-4 border-t border-slate-100 pt-3.5">
            {user ? (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {user.email} {!isLiveMode && '• Demo Mode'}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={handleSignOut}>
                  Sign Out
                </Button>
              </div>
            ) : (
              <Link to="/auth" onClick={() => setMobileOpen(false)} className="block">
                <Button variant="navy" className="w-full h-11">
                  Sign In / Create Account
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
