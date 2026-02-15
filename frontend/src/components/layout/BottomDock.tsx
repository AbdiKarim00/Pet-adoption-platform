'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PawIcon, GuardianShield, RegistrySearch, WarmHeart, UserIcon } from '../ui/Icons';

export const BottomDock: React.FC = () => {
    const pathname = usePathname();

    const navItems = [
        { label: 'Network', href: '/organizations', icon: <GuardianShield size={22} /> },
        { label: 'Registry', href: '/pets', icon: <RegistrySearch size={22} /> },
        { label: 'Home', href: '/', icon: <PawIcon size={22} /> },
        { label: 'Sanctuary', href: '/foster', icon: <WarmHeart size={22} /> },
        { label: 'Center', href: '/dashboard', icon: <UserIcon size={22} /> },
    ];

    return (
        <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] w-[92%] max-w-md">
            <div className="bg-white/80 backdrop-blur-2xl border border-white shadow-3xl rounded-[2.5rem] px-4 py-3 flex items-center justify-between shadow-indigo-500/10">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center gap-1.5 px-3 py-1 rounded-2xl transition-all duration-500 active:scale-90 ${isActive ? 'text-indigo-600' : 'text-slate-600'}`}
                        >
                            <div className={`p-2 rounded-xl transition-all duration-500 ${isActive ? 'bg-indigo-50 scale-110 shadow-inner' : 'bg-transparent'}`}>
                                {item.icon}
                            </div>
                            <span className={`text-[8px] font-black uppercase tracking-widest ${isActive ? 'opacity-100' : 'opacity-80'}`}>
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};
