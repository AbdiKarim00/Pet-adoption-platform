'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { apiClient } from '@/lib/api';
import { isAxiosError } from 'axios';
import { GuardianShield } from '@/components/ui/Icons';
import { GuardianSpinner } from '@/components/ui/GuardianSpinner';

function VerifyEmailContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const userId = searchParams.get('userId');
    const email = searchParams.get('email');

    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [countdown, setCountdown] = useState(0);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        if (!userId || !email) {
            router.push('/auth/register');
        }
    }, [userId, email, router]);

    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
        return undefined;
    }, [countdown]);

    const handleChange = (element: HTMLInputElement, index: number) => {
        if (isNaN(Number(element.value))) return;

        setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

        // Focus next input
        if (element.value !== '' && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        const code = otp.join('');
        if (code.length !== 6) {
            setError('Please enter the full 6-digit code');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const response = await apiClient.post('/api/auth/verify-email', {
                userId,
                code,
            });

            if (response.data) {
                setSuccess('Identity verified. Redirecting to mission control...');
                // The endpoint returns a token, we could sign in here if using next-auth
                // For now, let's redirect to login for a fresh start with the new account
                setTimeout(() => {
                    router.push('/auth/login?verified=true');
                }, 2000);
            }
        } catch (err: unknown) {
            if (isAxiosError(err)) {
                setError(err.response?.data?.error?.message || 'Verification failed');
            } else {
                setError('Verification failed');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (countdown > 0 || resending) return;

        setResending(true);
        setError('');
        setSuccess('');
        try {
            await apiClient.post('/api/auth/resend-verification', { email });
            setSuccess('A new Security Pass-key has been transmitted.');
            setCountdown(60); // 60 seconds cooldown
        } catch (err: unknown) {
            setError('Failed to resend mission code.');
        } finally {
            setResending(false);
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

            <div className="relative z-10 w-full max-w-xl">
                <div className="p-8 md:p-12 space-y-10 bg-white/90 shadow-2xl rounded-3xl">
                    <div className="text-center space-y-3">
                        <div className="w-14 h-14 bg-indigo-50 flex items-center justify-center rounded-2xl mx-auto">
                            <GuardianShield size={28} className="text-indigo-600 animate-pulse" />
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Verify Your Email</h1>
                        <p className="text-slate-500 font-medium text-xs">
                            We&apos;ve sent a code to: <span className="text-indigo-600 font-bold">{email}</span>
                        </p>
                    </div>

                    {error && (
                        <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-semibold text-center">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-xs font-semibold text-center">
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleVerify} className="space-y-8">
                        <div className="flex justify-between gap-3 md:gap-4">
                            {otp.map((data, index) => (
                                <input
                                    key={index}
                                    type="text"
                                    maxLength={1}
                                    value={data}
                                    ref={(el) => { inputRefs.current[index] = el; }}
                                    onChange={(e) => handleChange(e.target, index)}
                                    onKeyDown={(e) => handleKeyDown(e, index)}
                                    className="w-10 h-14 md:w-14 md:h-18 text-center text-xl font-bold rounded-xl border-2 border-slate-200 bg-white/50 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                                />
                            ))}
                        </div>

                        <button
                            type="submit"
                            disabled={loading || otp.join('').length !== 6}
                            className="btn-premium-primary w-full py-5 text-sm font-bold shadow-lg shadow-indigo-200 relative disabled:opacity-50"
                        >
                            {loading ? (
                                <GuardianSpinner size="sm" />
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    Verify Code
                                </span>
                            )}
                        </button>
                    </form>

                    <div className="pt-6 text-center border-t border-slate-100 space-y-4">
                        <p className="text-xs font-medium text-slate-500">
                            Didn&apos;t receive the code?{' '}
                            <button
                                onClick={handleResend}
                                disabled={countdown > 0 || resending}
                                className="text-indigo-600 font-bold hover:underline disabled:text-slate-300"
                            >
                                {countdown > 0 ? `Try again in ${countdown}s` : 'Resend Code'}
                            </button>
                        </p>
                        <Link href="/auth/register" className="block text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors">
                            ← Back to Registration
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<div className="min-screen flex items-center justify-center"><GuardianSpinner /></div>}>
            <VerifyEmailContent />
        </Suspense>
    );
}
