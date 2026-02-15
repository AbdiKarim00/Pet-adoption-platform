import React from 'react';
import { PawIcon } from './Icons';

interface GuardianSpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    color?: string;
    message?: string;
    fullScreen?: boolean;
}

export const GuardianSpinner: React.FC<GuardianSpinnerProps> = ({
    size = 'md',
    className = '',
    color = 'text-indigo-600',
    message,
    fullScreen = false
}) => {
    const sizeMap = {
        sm: 16,
        md: 24,
        lg: 40
    };

    const spinner = (
        <div className={`inline-flex flex-col items-center justify-center gap-4 ${className}`} role="status">
            <div className="relative flex items-center justify-center">
                {/* Outer pulse */}
                <div className={`absolute inset-0 rounded-full bg-indigo-500/20 animate-ping duration-[2000ms]`} />

                {/* Core Icon */}
                <PawIcon
                    size={sizeMap[size]}
                    className={`${color} animate-cute-bounce`}
                    strokeWidth={size === 'lg' ? 2 : 2.5}
                />
            </div>
            {message && (
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 animate-pulse">
                    {message}
                </span>
            )}
            <span className="sr-only">Guardian is working...</span>
        </div>
    );

    if (fullScreen) {
        return (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/80 backdrop-blur-md">
                {spinner}
            </div>
        );
    }

    return spinner;
};
