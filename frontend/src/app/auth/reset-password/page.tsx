'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import { PawIcon } from '@/components/ui/Icons';
import { ENV } from '@/lib/env';
import { logger } from '@/lib/logger';

function ResetPasswordForm() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get('token');

    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: '',
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);
        setMessage('');
        setError('');

        try {
            const response = await fetch(`${ENV.apiBaseUrl}/api/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    token,
                    password: formData.password,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage('Success! Your password has been changed.');
                setTimeout(() => router.push('/auth/login'), 3000);
            } else {
                setError(data.error?.message || 'Failed to reset password. The link might be expired.');
            }
        } catch (err) {
            logger.apiError('/api/auth/reset-password', err as Error, { token });
            setError('Connection failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="text-center space-y-4">
                <p className="text-red-500 font-bold text-sm">Invalid password reset link.</p>
                <Link href="/auth/forgot-password" className="text-indigo-600 font-bold hover:underline block">
                    Request a new link
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="text-center space-y-3">
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Set New Password</h1>
                <p className="text-slate-500 font-medium text-xs">Please choose a strong password you can remember</p>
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
                        <label className="text-xs font-bold text-slate-600 pl-1 uppercase tracking-wider">New Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="input-premium"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-600 pl-1 uppercase tracking-wider">Confirm New Password</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            className="input-premium"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-premium-primary w-full py-5 text-sm font-bold shadow-lg shadow-indigo-200"
                    >
                        {loading ? 'Updating password...' : 'Update Password'}
                    </button>
                </form>
            )}
        </div>
    );
}

export default function ResetPasswordPage() {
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
                    <div className="text-center">
                        <div className="w-14 h-14 bg-indigo-50 flex items-center justify-center rounded-2xl mx-auto mb-6">
                            <PawIcon size={28} className="text-indigo-600" />
                        </div>
                    </div>

                    <Suspense fallback={<div className="text-center py-10 text-slate-400">Loading reset session...</div>}>
                        <ResetPasswordForm />
                    </Suspense>

                    <div className="pt-6 text-center border-t border-slate-100">
                        <Link href="/auth/login" className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors">
                            Return to login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
