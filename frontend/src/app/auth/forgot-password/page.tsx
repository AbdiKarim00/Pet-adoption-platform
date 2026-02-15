'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { GuardianShield } from '@/components/ui/Icons';
import { ENV } from '@/lib/env';
import { logger } from '@/lib/logger';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setError('');

        try {
            const response = await fetch(`${ENV.apiBaseUrl}/api/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage('Check your email! We\'ve sent you a link to reset your password if your account exists.');
            } else {
                setError(data.error?.message || 'Something went wrong. Please try again.');
            }
        } catch (err) {
            logger.apiError('/api/auth/forgot-password', err as Error, { email });
            setError('Connection failed. Please check your internet and try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden font-outfit">
            {/* Background */}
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
                        <Link href="/auth/login" className="inline-block hover:scale-105 transition-transform duration-500">
                            <div className="w-14 h-14 bg-indigo-50 flex items-center justify-center rounded-2xl mx-auto">
                                <GuardianShield size={28} className="text-indigo-600" />
                            </div>
                        </Link>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Recover Account</h1>
                        <p className="text-slate-500 font-medium text-xs">Enter your email and we&apos;ll help you reset your password</p>
                    </div>

                    {message && (
                        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-xs font-semibold text-center">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-semibold text-center">
                            {error}
                        </div>
                    )}

                    {!message && (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-600 pl-1 uppercase tracking-wider">Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="input-premium"
                                    placeholder="you@example.com"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-premium-primary w-full py-5 text-sm font-bold shadow-lg shadow-indigo-200"
                            >
                                {loading ? 'Sending link...' : 'Send Reset Link'}
                            </button>
                        </form>
                    )}

                    <div className="pt-6 text-center border-t border-slate-100">
                        <Link href="/auth/login" className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors">
                            ← Return to Login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
