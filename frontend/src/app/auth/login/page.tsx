'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { GuardianShield, PawIcon } from '@/components/ui/Icons';
import { logger } from '@/lib/logger';
import { loginRateLimiter } from '@/lib/rate-limiter';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');
    if (!validate()) return;

    // Check rate limit
    const rateLimitKey = `login-${formData.email}`;
    if (!loginRateLimiter.isAllowed(rateLimitKey)) {
      setGeneralError(loginRateLimiter.getMessage(rateLimitKey));
      return;
    }

    setLoading(true);
    try {
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      if (result?.error) {
        // NextAuth doesn't pass through the exact 403 error object easily in the 'credentials' provider result.
        // Usually, it maps errors to a string. 
        // We might need to check the backend response if we were using a custom fetch, 
        // but NextAuth 'signIn' abstracts it. 
        // However, if the backend returns 403, NextAuth usually just says 'CredentialsSignin'.
        // To properly handle the 403 with data, we might need a custom check or just a better error message.
        setGeneralError('Invalid email or password');
      } else if (result?.ok) {
        router.push('/dashboard');
      }
    } catch (error: unknown) {
      logger.authError('Login error', error as Error, {
        email: formData.email,
      });
      setGeneralError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Check for verified parameter
  const [successMessage, setSuccessMessage] = useState('');
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('verified') === 'true') {
      setSuccessMessage('Identity verified successfully. You may now authenticate.');
    }
  }, []);

  const handleOAuthSignIn = async (provider: string) => {
    try {
      await signIn(provider, { callbackUrl: '/dashboard' });
    } catch (error) {
      logger.authError(`${provider} sign-in error`, error as Error, { provider });
      setGeneralError(`Failed to sign in with ${provider}`);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden font-outfit">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/auth-bg.png"
          alt="Background"
          fill
          className="object-cover scale-110 blur-[2px]"
          priority
        />
        <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px]" />
      </div>

      <div className="relative z-10 w-full max-w-lg px-6">
        <div className="p-8 md:p-12 space-y-10 bg-white/90 shadow-2xl rounded-3xl">
          <div className="text-center space-y-3">
            <Link href="/" className="inline-block hover:scale-105 transition-transform duration-500">
              <PawIcon size={56} className="text-indigo-600" />
            </Link>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome Back</h1>
            <p className="text-slate-500 font-medium text-xs">Sign in to your PawsConnect account</p>
          </div>

          {successMessage && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-xs font-semibold text-center">
              {successMessage}
            </div>
          )}

          {generalError && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-semibold text-center">
              {generalError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 pl-1 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`input-premium ${errors.email ? 'border-red-400 ring-red-100' : ''}`}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
              {errors.email && <p className="text-[10px] font-bold text-red-500 pl-1">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between pl-1">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Password</label>
                <Link href="/auth/forgot-password" className="text-xs font-bold text-indigo-600 hover:text-indigo-800">
                  Forgot Password?
                </Link>
              </div>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`input-premium ${errors.password ? 'border-red-400 ring-red-100' : ''}`}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
              {errors.password && <p className="text-[10px] font-bold text-red-500 pl-1">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-premium-primary w-full py-5 text-sm font-bold shadow-lg shadow-indigo-200"
            >
              <span className="flex items-center justify-center gap-2">
                <GuardianShield size={18} />
                {loading ? 'Signing In...' : 'Sign In'}
              </span>
            </button>
          </form>

          {/* Identity Provider divider */}
          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100"></div>
            </div>
            <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <span className="bg-white px-4">Or sign in with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleOAuthSignIn('google')}
              className="flex items-center justify-center gap-3 py-3 border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors bg-white text-slate-700 shadow-sm"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span className="text-xs font-bold">Google</span>
            </button>
            <button
              onClick={() => handleOAuthSignIn('facebook')}
              className="flex items-center justify-center gap-3 py-3 border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors bg-white text-slate-700 shadow-sm"
            >
              <svg className="w-5 h-5 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              <span className="text-xs font-bold">Facebook</span>
            </button>
          </div>

          <div className="pt-6 text-center border-t border-slate-100">
            <p className="text-xs font-medium text-slate-500">
              New to PawsConnect?{' '}
              <Link href="/auth/register" className="text-indigo-600 font-bold hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
