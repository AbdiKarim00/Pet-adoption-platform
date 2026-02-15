import React from 'react';
import Link from 'next/link';
import { PawIcon, WarmHeart } from '../ui/Icons';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 text-slate-500 font-outfit border-t border-white/5">
      <div className="container mx-auto px-8 py-24">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16">
          {/* Brand Section */}
          <div className="space-y-8">
            <Link href="/" className="flex items-center gap-3 group">
              <PawIcon size={32} className="text-indigo-500 animate-cute-bounce" />
              <div className="text-2xl font-black tracking-tighter text-white">
                PAWS<span className="text-peach-400">CONNECT</span>
              </div>
            </Link>
            <p className="text-xs leading-relaxed font-medium">
              The National Rescue Registry of Kenya. We orchestrate the intersection of mercy and technology to ensure every life is documented, verified, and loved.
            </p>
            <div className="flex gap-4">
              {['FB', 'TW', 'IG', 'LI'].map((social) => (
                <div key={social} className="w-10 h-10 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-[10px] font-black text-indigo-200/50 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 transition-all cursor-pointer hover-lift-spring">
                  {social}
                </div>
              ))}
            </div>
          </div>

          {/* Registry Links */}
          <div className="space-y-8">
            <h3 className="text-white font-black uppercase tracking-[0.3em] text-[10px]">Active Registry</h3>
            <ul className="space-y-4 text-xs font-bold">
              <li><Link href="/pets" className="hover:text-peach-400 transition-colors flex items-center gap-2 group"><span className="w-1.5 h-1.5 rounded-full bg-slate-800 group-hover:bg-peach-400 transition-colors" />Available Protégés</Link></li>
              <li><Link href="/organizations" className="hover:text-peach-400 transition-colors flex items-center gap-2 group"><span className="w-1.5 h-1.5 rounded-full bg-slate-800 group-hover:bg-peach-400 transition-colors" />Validated Shelters</Link></li>
              <li><Link href="/foster" className="hover:text-peach-400 transition-colors flex items-center gap-2 group"><span className="w-1.5 h-1.5 rounded-full bg-slate-800 group-hover:bg-peach-400 transition-colors" />Sanctuary Network</Link></li>
              <li><Link href="/donations" className="hover:text-peach-400 transition-colors flex items-center gap-2 group"><span className="w-1.5 h-1.5 rounded-full bg-slate-800 group-hover:bg-peach-400 transition-colors" />Mercy Channels</Link></li>
            </ul>
          </div>

          {/* Network Operations */}
          <div className="space-y-8">
            <h3 className="text-white font-black uppercase tracking-[0.3em] text-[10px]">Operations</h3>
            <ul className="space-y-4 text-xs font-bold">
              <li><Link href="/organizations/register" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><span className="w-1.5 h-1.5 rounded-full bg-slate-800 group-hover:bg-indigo-400 transition-colors" />Register Shelter</Link></li>
              <li><Link href="/organizations/verification" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><span className="w-1.5 h-1.5 rounded-full bg-slate-800 group-hover:bg-indigo-400 transition-colors" />Shield Certification</Link></li>
              <li><Link href="/billing" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><span className="w-1.5 h-1.5 rounded-full bg-slate-800 group-hover:bg-indigo-400 transition-colors" />Priority Indexing</Link></li>
              <li><Link href="/contact/partner" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><span className="w-1.5 h-1.5 rounded-full bg-slate-800 group-hover:bg-indigo-400 transition-colors" />Command Support</Link></li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div className="space-y-8">
            <h3 className="text-white font-black uppercase tracking-[0.3em] text-[10px]">Headquarters</h3>
            <div className="space-y-4 text-xs font-bold leading-relaxed">
              <p>Nairobi HQ, Kenya</p>
              <p className="text-indigo-400">registry@pawsconnect.ke</p>
              <div className="pt-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-peach-500/10 border border-peach-500/20 flex items-center justify-center text-peach-400 animate-guardian-pulse">
                  <WarmHeart size={18} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Heart-line Active</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-24 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-black uppercase tracking-widest">
          <p className="text-slate-600">&copy; {currentYear} PAWSCONNECT REGISTRY. PROTECTING LIVES THROUGH TECHNOLOGY.</p>
          <div className="flex gap-10">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Shield</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Registry Protocols</Link>
            <Link href="/security" className="hover:text-white transition-colors">Vault Security</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
