'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import Image from 'next/image';
import { NotificationBell } from '../notifications/NotificationBell';
import { PawIcon, GuardianShield, RegistrySearch } from '../ui/Icons';
import { Skeleton } from '../ui/Skeleton';
import { usePathname } from 'next/navigation';

export const Header: React.FC = () => {
  const { data: session, status } = useSession();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const pathname = usePathname();
  const isHome = pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Update scrolled state for background changes
      setIsScrolled(currentScrollY > 10);

      // Handle visibility on scroll down/up
      if (currentScrollY < 10) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        setIsVisible(false); // Hide on scroll down after 100px
      } else if (currentScrollY < lastScrollY.current) {
        setIsVisible(true); // Show on scroll up
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSignOut = () => {
    signOut({ callbackUrl: '/' });
  };

  return (
    <header 
      className={`sticky top-0 z-50 transition-all duration-500 ease-in-out ${isScrolled ? 'bg-white/95 backdrop-blur-3xl shadow-2xl shadow-indigo-500/5' : 'bg-transparent'} ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}
      role="banner"
      aria-label="Main navigation"
    >
      <div className="container mx-auto px-6 md:px-8">
        <div className="flex items-center justify-between h-20 md:h-24">
          {/* Logo */}
          <Link 
            href="/" 
            className="flex items-center gap-3 group shrink-0"
            aria-label="PawsConnect Kenya home"
          >
            <div className={`text-2xl md:text-3xl font-black tracking-tighter transition-all duration-700 flex items-center gap-2 ${isScrolled ? 'text-indigo-600 scale-95' : (isHome ? 'text-slate-900' : 'text-slate-900')}`}>
              <PawIcon size={isScrolled ? 28 : 32} className={`transition-transform duration-700 ${isScrolled ? 'text-indigo-600' : (isHome ? 'text-slate-900' : 'text-slate-900 group-hover:text-indigo-500')}`} />
              <span>PAWS<span className="text-peach-400">CONNECT</span></span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav 
            className="hidden lg:flex items-center gap-10"
            role="navigation"
            aria-label="Primary navigation"
          >
            {[
              { label: 'Active Registry', href: '/pets', icon: <RegistrySearch size={14} />, ariaLabel: 'Browse available pets' },
              { label: 'Rescue Network', href: '/organizations', icon: <GuardianShield size={14} />, ariaLabel: 'View rescue organizations' },
              { label: 'Safe Havens', href: '/foster', icon: <PawIcon size={14} />, ariaLabel: 'Foster program information' },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[10px] font-black uppercase tracking-[0.25em] transition-all py-2 relative group flex items-center gap-2 ${isScrolled ? 'text-slate-700 hover:text-indigo-600' : (isHome ? 'text-slate-700 hover:text-indigo-600' : 'text-slate-700 hover:text-indigo-600')}`}
                aria-label={link.ariaLabel}
              >
                <span className={`opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500 ${isHome && !isScrolled ? 'text-indigo-500' : 'text-indigo-500'}`}>
                  {link.icon}
                </span>
                {link.label}
                <span className={`absolute -bottom-1 left-0 w-0 h-1 rounded-full transition-all duration-700 group-hover:w-full ${isHome && !isScrolled ? 'bg-peach-400' : 'bg-peach-400'}`} />
              </Link>
            ))}
          </nav>

          {/* Actions & Mobile Toggle */}
          <div className="flex items-center gap-4 md:gap-8" role="navigation" aria-label="User actions">
            {status === 'loading' ? (
              <Skeleton width={96} height={40} className="rounded-2xl" aria-label="Loading user information" />
            ) : session ? (
              <div className="hidden md:flex items-center gap-8">
                <NotificationBell />
                <div className="h-8 w-px bg-slate-100" role="separator" aria-hidden="true" />
                <Link 
                  href="/dashboard" 
                  className={`text-[10px] font-black uppercase tracking-widest transition-colors ${isScrolled ? 'text-slate-700 hover:text-indigo-600' : (isHome ? 'text-slate-700 hover:text-indigo-600' : 'text-slate-700 hover:text-indigo-600')}`}
                  aria-label="Go to dashboard"
                >
                  Guardian Center
                </Link>

                <div 
                  className="flex items-center gap-3 bg-white p-2 pr-6 rounded-full shadow-sm border border-slate-50 hover:border-indigo-100 transition-all cursor-pointer group hover-lift-spring"
                  role="button"
                  tabIndex={0}
                  aria-label={`User profile: ${session.user.name}`}
                >
                  {session.user.image ? (
                    <Image
                      src={session.user.image}
                      alt={session.user.name ?? 'Guardian'}
                      width={40}
                      height={40}
                      className="rounded-full ring-4 ring-white shadow-sm"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-[10px] font-black transition-transform duration-700 group-hover:rotate-12">
                      {session.user.name?.[0] ?? 'G'}
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-slate-800 tracking-tight">{session.user.name}</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Verified Life-Saver</span>
                  </div>
                </div>

                <button
                  onClick={handleSignOut}
                  className={`text-[10px] font-black uppercase tracking-widest transition-colors ${isScrolled ? 'text-slate-500 hover:text-red-500' : (isHome ? 'text-slate-500 hover:text-red-500' : 'text-slate-500 hover:text-red-500')}`}
                  aria-label="Sign out of your account"
                >
                  Exit
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-6">
                <Link 
                  href="/auth/login" 
                  className={`text-[10px] font-black uppercase tracking-[0.25em] transition-colors ${isScrolled ? 'text-slate-700 hover:text-indigo-600' : (isHome ? 'text-slate-700 hover:text-indigo-600' : 'text-slate-700 hover:text-indigo-600')}`}
                  aria-label="Sign in to your account"
                >
                  Guardian Entrance
                </Link>
                <Link 
                  href="/auth/register" 
                  className="btn-premium-primary py-4 px-10 text-[9px] tracking-[0.2em] shadow-xl hover:shadow-indigo-500/30 transition-all"
                  aria-label="Create a new account"
                >
                  Initiate Guardianship
                </Link>
              </div>
            )}

            {/* Mobile Profile Access */}
            {session && (
              <div className="md:hidden flex items-center gap-3">
                <NotificationBell />
                <Link 
                  href="/dashboard" 
                  className="w-10 h-10 rounded-full overflow-hidden border-2 border-slate-50 shadow-sm active:scale-90 transition-transform"
                  aria-label={`Dashboard for ${session.user.name}`}
                >
                  {session.user.image ? (
                    <Image
                      src={session.user.image}
                      alt={session.user.name ?? 'Guardian'}
                      width={40}
                      height={40}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-[10px] font-black">
                      {session.user.name?.[0] ?? 'G'}
                    </div>
                  )}
                </Link>
              </div>
            )}

            {!session && (
              <Link 
                href="/auth/login" 
                className="md:hidden w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 active:scale-95 transition-transform"
                aria-label="Sign in"
              >
                <GuardianShield size={20} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
