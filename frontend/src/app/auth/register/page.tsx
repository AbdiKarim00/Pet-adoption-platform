'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { registrationRateLimiter } from '@/lib/rate-limiter';
import { UserRole } from '@/types';
import { isAxiosError } from 'axios';
import { GuardianShield, PawIcon } from '@/components/ui/Icons';
import { GuardianSpinner } from '@/components/ui/GuardianSpinner';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '' as UserRole | '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const roleOptions = [
    { value: 'adopter', label: 'Adopter - Find a best friend' },
    { value: 'shelter_staff', label: 'Shelter Staff - Hero management' },
    { value: 'rescuer', label: 'Rescuer - Independent savior' },
    { value: 'foster', label: 'Foster - Providing safe haven' },
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Must be at least 8 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (!formData.role) newErrors.role = 'Please select your role';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');
    if (!validate()) return;

    // Check rate limit
    const rateLimitKey = `register-${formData.email}`;
    if (!registrationRateLimiter.isAllowed(rateLimitKey)) {
      setGeneralError(registrationRateLimiter.getMessage(rateLimitKey));
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post<{ user: { id: string, email: string } }>(
        API_ENDPOINTS.AUTH.REGISTER,
        {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
        }
      );

      if (response.data && response.data.user) {
        const { id, email } = response.data.user;
        router.push(`/auth/verify-email?userId=${id}&email=${encodeURIComponent(email)}`);
      }
    } catch (error: unknown) {
      logger.apiError(API_ENDPOINTS.AUTH.REGISTER, error as Error, {
        email: formData.email,
        role: formData.role,
      });
      setGeneralError(isAxiosError(error) ? error.response?.data?.error?.message || 'Failed to create account.' : 'Failed to create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden py-12 px-6 font-outfit">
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

      <div className="relative z-10 w-full max-w-2xl">
        <div className="p-8 md:p-12 space-y-10 bg-white/90 shadow-2xl rounded-3xl">
          <div className="text-center space-y-3">
            <Link href="/" className="inline-block hover:scale-105 transition-transform duration-500">
              <div className="w-14 h-14 bg-indigo-50 flex items-center justify-center rounded-2xl mx-auto">
                <PawIcon size={28} className="text-indigo-600" />
              </div>
            </Link>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Join the PawsConnect Family</h1>
            <p className="text-slate-500 font-medium text-xs">Create your account to start helping cats</p>
          </div>

          {generalError && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-semibold text-center">
              {generalError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 pl-1 uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`input-premium ${errors.name ? 'border-red-400 ring-red-100' : ''}`}
                  placeholder="Your Name"
                  required
                />
                {errors.name && <p className="text-[10px] font-bold text-red-500 pl-1">{errors.name}</p>}
              </div>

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
                />
                {errors.email && <p className="text-[10px] font-bold text-red-500 pl-1">{errors.email}</p>}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 pl-1 uppercase tracking-wider">Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`input-premium ${errors.password ? 'border-red-400 ring-red-100' : ''}`}
                  placeholder="••••••••"
                  required
                />
                {errors.password && <p className="text-[10px] font-bold text-red-500 pl-1">{errors.password}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 pl-1 uppercase tracking-wider">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`input-premium ${errors.confirmPassword ? 'border-red-400 ring-red-100' : ''}`}
                  placeholder="••••••••"
                  required
                />
                {errors.confirmPassword && <p className="text-[10px] font-bold text-red-500 pl-1">{errors.confirmPassword}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 pl-1 uppercase tracking-wider">Your Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className={`select-premium ${errors.role ? 'border-red-400 ring-red-100' : ''}`}
                required
              >
                <option value="" disabled>Select your role</option>
                {roleOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              {errors.role && <p className="text-[10px] font-bold text-red-500 pl-1">{errors.role}</p>}
            </div>

            <div className="flex items-start gap-4 pl-1">
              <input type="checkbox" required className="mt-1 w-5 h-5 rounded-lg border-slate-200 bg-white text-indigo-500 focus:ring-indigo-500/20" />
              <p className="text-[11px] font-semibold text-slate-500 leading-relaxed">
                I accept the <Link href="/terms" className="text-indigo-600 font-bold hover:underline">Terms of Service</Link> and <Link href="/privacy" className="text-indigo-600 font-bold hover:underline">Privacy Policy</Link>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-premium-primary w-full py-5 text-sm font-bold shadow-lg shadow-indigo-200 relative"
            >
              {loading ? (
                <GuardianSpinner size="sm" />
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <GuardianShield size={18} />
                  Create Account
                </span>
              )}
            </button>
          </form>

          <div className="pt-6 text-center border-t border-slate-100">
            <p className="text-xs font-medium text-slate-500">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-indigo-600 font-bold hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
