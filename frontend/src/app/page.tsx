'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MainLayout } from '@/components/layout/MainLayout';
import { PawIcon, GuardianShield, RegistrySearch, WarmHeart } from '@/components/ui/Icons';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';

interface PlatformMetrics {
  total_pets_listed: number;
  adoptions_completed: number;
  active_fosters: number;
  total_applications: number;
  total_organizations: number;
}

export default function Home() {
  const [metrics, setMetrics] = useState<PlatformMetrics | null>(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await apiClient.get<{ success: boolean; data: PlatformMetrics }>(API_ENDPOINTS.PUBLIC.METRICS);
        if (response.data?.success) {
          setMetrics(response.data.data);
        }
      } catch (error) {
        logger.apiError(API_ENDPOINTS.PUBLIC.METRICS, error as Error);
      }
    };
    fetchMetrics();
  }, []);

  return (
    <MainLayout>
      <div className="font-outfit">
        {/* The Warm Guardian Hero - Now Immersive & Full Width */}
        <section className="relative overflow-hidden bg-slate-950 text-white min-h-[70vh] md:min-h-[85vh] flex items-center">
          <div className="absolute inset-0 z-0">
            <Image
              src="/hero-collages.png"
              alt="Happy pets collage"
              fill
              className="object-cover opacity-30 md:opacity-40 animate-guardian-pulse"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-950/80 to-slate-950" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(99,102,241,0.15),transparent)]" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 w-full py-20 md:py-32">
            <div className="max-w-4xl space-y-8 md:space-y-12">
              <div className="flex">
                <div className="inline-flex items-center gap-3 px-4 md:px-6 py-2 md:py-2.5 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 text-[9px] md:text-[10px] font-black tracking-[0.2em] md:tracking-[0.3em] uppercase">
                  <span className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-indigo-400 shadow-[0_0_15px_rgba(129,140,248,0.9)] animate-pulse" />
                  National Welfare Society • {metrics?.total_applications ?? '...'} Lives Changed
                </div>
              </div>

              <h1 className="text-5xl md:text-[10rem] font-black leading-[0.85] tracking-tighter">
                A Warm <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-br from-peach-300 to-orange-400 animate-cute-bounce inline-block">Guardian</span> <br />
                for every pet
              </h1>

              <div className="grid md:grid-cols-2 gap-12 items-end">
                <p className="text-lg md:text-2xl text-indigo-100/70 leading-relaxed font-medium">
                  Kenya&apos;s digital sanctuary for abandoned souls. We bridge the gap between mercy and ownership through an immutable registry of trust.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 md:gap-6">
                  <Link href="/pets" className="btn-cute py-5 md:py-6 px-10 md:px-16 text-xs md:text-sm flex items-center justify-center gap-4 group">
                    Find a Protégé
                    <PawIcon size={20} className="group-hover:rotate-12 transition-transform" />
                  </Link>
                  <Link href="/auth/register" className="glass-card bg-white/5 backdrop-blur-3xl border-white/10 text-white px-8 md:px-10 py-5 md:py-6 flex items-center justify-center gap-4 hover-lift-spring uppercase text-[9px] md:text-[10px] font-black tracking-widest">
                    Shelter Portal
                    <GuardianShield size={18} className="text-indigo-400" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Edge Fade */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent" />
        </section>

        <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-16 md:space-y-32 pb-16 md:pb-32 pt-16 md:pt-32">
          {/* Brand Pillars */}
          <section>
            <div className="grid md:grid-cols-3 gap-12">
              {[
                { title: 'The Shield', desc: 'Rigorous vetting for every shelter. We ensure every "Verified" badge means absolute safety.', icon: <GuardianShield size={42} />, color: 'indigo' },
                { title: 'The Search', desc: 'Complete verifiable medical history. Transparent records for a lifetime of health.', icon: <RegistrySearch size={42} />, color: 'peach' },
                { title: 'The Impact', desc: 'Secure M-Pesa channels. Your mercy goes directly to the paws that need it most.', icon: <WarmHeart size={42} />, color: 'savannah' }
              ].map((feature, i) => (
                <div key={i} className="glass-card p-8 md:p-16 space-y-6 md:space-y-10 hover-lift-spring group border-slate-100 hover:border-indigo-100 transition-all bg-white shadow-2xl shadow-indigo-500/5">
                  <div className={`w-16 h-16 md:w-24 md:h-24 rounded-2xl md:rounded-[3rem] bg-${feature.color}-50 flex items-center justify-center text-2xl md:text-4xl shadow-inner group-hover:scale-110 transition-transform duration-700 ease-[var(--ease-guardian)]`}>
                    <div className={`text-${feature.color}-500 group-hover:animate-cute-bounce scale-75 md:scale-100`}>
                      {feature.icon}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">{feature.title}</h3>
                    <p className="text-sm md:text-base text-slate-500 font-medium leading-relaxed">
                      {feature.desc}
                    </p>
                  </div>
                  <div className="pt-4 flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-indigo-600 transition-colors">
                    Protocol Details <span className="text-xl group-hover:translate-x-2 transition-transform">→</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Impact Visualizer Section */}
          <section className="bg-slate-900 rounded-[3rem] md:rounded-[5rem] p-8 md:p-24 relative overflow-hidden text-white">
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
            <div className="relative z-10 grid lg:grid-cols-2 gap-12 md:gap-24 items-center">
              <div className="space-y-6 md:space-y-10">
                <h2 className="text-4xl md:text-7xl font-black tracking-tighter leading-[0.9] text-center md:text-left">
                  Real-time <br />
                  <span className="text-indigo-400">Transparency</span>
                </h2>
                <p className="text-base md:text-xl text-indigo-100/60 leading-relaxed font-medium text-center md:text-left">
                  Our registry provides absolute visibility into every adoption journey. From the moment a pet enters a shelter to their placement in a forever home.
                </p>
                <div className="flex justify-center md:justify-start gap-8 md:gap-12 pb-4">
                  {[
                    { label: 'Verified Paws', val: metrics?.total_pets_listed?.toLocaleString() ?? '...' },
                    { label: 'Safe Shelters', val: metrics?.total_organizations?.toLocaleString() ?? '...' },
                    { label: 'Daily Rescues', val: '15+' }
                  ].map((stat, i) => (
                    <div key={i} className="space-y-1 text-center md:text-left">
                      <div className="text-2xl md:text-4xl font-black text-white tracking-tighter">{stat.val}</div>
                      <div className="text-[8px] md:text-[10px] font-black text-indigo-400 uppercase tracking-widest">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative aspect-square glass-card bg-white/5 border-white/10 p-2 md:p-4 animate-guardian-pulse max-w-md mx-auto w-full">
                <div className="relative h-full w-full rounded-[2.5rem] overflow-hidden shadow-2xl">
                  <Image
                    src="/cat-5.jpeg"
                    alt="Registry analytics"
                    fill
                    className="object-cover transition-transform duration-1000 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent" />
                </div>
              </div>
            </div>
          </section>

          {/* Final CTA */}
          <section className="text-center space-y-8 md:space-y-12 py-12 md:py-24">
            <div className="w-16 h-16 md:w-24 md:h-24 bg-peach-50 rounded-full flex items-center justify-center mx-auto animate-cute-bounce shadow-inner">
              <WarmHeart size={32} className="text-peach-500 md:hidden" />
              <WarmHeart size={42} className="text-peach-500 hidden md:block" />
            </div>
            <h2 className="text-4xl md:text-8xl font-black tracking-tighter max-w-4xl mx-auto px-4 leading-[0.9]">
              Ready to join the <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-br from-indigo-600 to-violet-600">Guardians of Trust?</span>
            </h2>
            <div className="flex flex-col sm:flex-row justify-center gap-4 md:gap-8 px-8">
              <Link href="/pets" className="btn-premium-primary px-10 md:px-20 py-5 md:py-8 text-xs md:text-sm shadow-2xl md:shadow-[0_20px_50px_rgba(99,102,241,0.3)]">
                Apply to Adopt
              </Link>
              <Link href="/foster" className="btn-premium-secondary px-8 md:px-14 py-5 md:py-8 text-xs md:text-sm backdrop-blur-3xl">
                Offer Sanctuary
              </Link>
            </div>
          </section>
        </div>
      </div>
    </MainLayout>
  );
}
