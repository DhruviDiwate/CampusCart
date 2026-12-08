import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, MapPin } from 'lucide-react';
import { CampusCartLogo } from './Navbar';

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-[#0B1120] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <CampusCartLogo light />
            <p className="text-sm leading-relaxed text-slate-400">
              An AI-assisted student marketplace built for college campuses. Trade gear safely on campus, compare prices side-by-side, and evaluate value before you buy.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              Gemini AI &amp; Supabase Ready
            </div>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-200">
              Marketplace
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/marketplace" className="hover:text-white transition-colors">
                  Browse All Gear
                </Link>
              </li>
              <li>
                <Link to="/marketplace?category=Laptops" className="hover:text-white transition-colors">
                  Student Laptops
                </Link>
              </li>
              <li>
                <Link to="/marketplace?category=Engineering+Kits" className="hover:text-white transition-colors">
                  Engineering Kits
                </Link>
              </li>
              <li>
                <Link to="/marketplace?category=Books+%26+Notes" className="hover:text-white transition-colors">
                  Books &amp; Study Notes
                </Link>
              </li>
              <li>
                <Link to="/sell" className="hover:text-white transition-colors">
                  List a Product
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-200">
              Smart Tools
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/ai-evaluator" className="hover:text-white transition-colors">
                  AI Product Evaluator
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-white transition-colors">
                  Compare Products
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-white transition-colors">
                  Campus Sign In / Sign Up
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-200">
              Campus Safety
            </h4>
            <div className="space-y-3 text-sm text-slate-400">
              <p className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                <span>Inspect hardware and verify condition in person before payment.</span>
              </p>
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                <span>Prefer busy public zones: Library Atrium, Student Union, Engineering Quad.</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CampusCart. Built for student communities.</p>
          <p>
            Preloaded items labeled &ldquo;Demo Sample&rdquo; are demonstration data, not live retail price quotes.
          </p>
        </div>
      </div>
    </footer>
  );
}
