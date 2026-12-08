import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Sparkles,
  LogIn,
  UserPlus,
  Loader2,
  AlertCircle,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { useCampusCart } from '@/context/CampusCartContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Select } from '@/components/ui/input';

export function AuthPage() {
  const { signIn, signUp, signInAsDemoStudent, isSupabaseConfigured } = useCampusCart();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [graduationYear, setGraduationYear] = useState('2027');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await signIn({ email, password })
          : await signUp({ name, email, password, department, graduationYear });

      if (!res.ok) {
        setError(res.error || 'Authentication failed.');
      } else if (res.requiresEmailConfirmation) {
        setNotice(res.message);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    signInAsDemoStudent();
    navigate('/dashboard');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-12">
        {/* Left Navy Brand Panel */}
        <div className="flex flex-col justify-between bg-[#0B1120] p-8 text-white lg:col-span-5">
          <div>
            <Badge className="border-slate-700 bg-slate-900 text-violet-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Campus Identity
            </Badge>
            <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight">
              Welcome to CampusCart
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Sign in with your student account to publish gear, message peers, save wishlist items,
              and sync your dashboard.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-300">
                <Zap className="h-4 w-4" />
                Demo Sandbox Access
              </div>
              <p className="mt-1.5 text-xs text-slate-300">
                Exploring CampusCart without setting up Supabase? Jump in with our Demo Student
                account (local browser persistence).
              </p>
              <Button
                type="button"
                variant="secondary"
                onClick={handleDemoLogin}
                className="mt-3 w-full gap-2"
              >
                <Sparkles className="h-4 w-4" />
                Continue as Demo Student
              </Button>
            </div>

            <p className="text-[11px] text-slate-400">
              Backend:{' '}
              {isSupabaseConfigured
                ? 'Live Supabase Auth enabled'
                : 'Local Demo Sandbox (configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY for live auth)'}
            </p>
          </div>
        </div>

        {/* Right Auth Form */}
        <div className="p-8 sm:p-10 lg:col-span-7">
          <div className="mb-6 inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setNotice('');
              }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#0B1120] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
                setNotice('');
              }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                mode === 'signup'
                  ? 'bg-white text-[#0B1120] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="font-display text-2xl font-bold text-[#0B1120]">
            {mode === 'login' ? 'Sign in to your account' : 'Join your campus marketplace'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {mode === 'login'
              ? 'Enter your campus email and password.'
              : 'Use your university .edu email for verified campus badges.'}
          </p>

          {notice && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Jordan Patel"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Department / Major
                    </label>
                    <Input
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Computer Science"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Graduation Year
                    </label>
                    <Select
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                    >
                      {['2026', '2027', '2028', '2029', '2030'].map((yr) => (
                        <option key={yr} value={yr}>
                          Class of {yr}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Campus Email *
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Password *
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter password'}
                required
              />
            </div>

            <Button type="submit" size="lg" disabled={loading} className="w-full gap-2">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Please wait...
                </>
              ) : mode === 'login' ? (
                <>
                  <LogIn className="h-4 w-4" />
                  Sign In
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Create Student Account
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
