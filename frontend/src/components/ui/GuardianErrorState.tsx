import React from 'react';
import { GuardianShield } from './Icons';

interface GuardianErrorStateProps {
    title?: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
    variant?: 'warning' | 'error' | 'info';
}

export const GuardianErrorState: React.FC<GuardianErrorStateProps> = ({
    title = 'Protocol Interrupted',
    description = 'The secure connection to the registry encountered an anomaly. Please re-authenticate the link.',
    actionLabel = 'Retry Secure Link',
    onAction,
    variant = 'error',
}) => {
    const styles = {
        error: {
            bg: 'bg-red-50/50',
            border: 'border-red-100',
            iconBg: 'bg-red-100',
            iconColor: 'text-red-600',
            btn: 'bg-red-600 hover:bg-red-700 text-white shadow-red-200',
        },
        warning: {
            bg: 'bg-amber-50/50',
            border: 'border-amber-100',
            iconBg: 'bg-amber-100',
            iconColor: 'text-amber-600',
            btn: 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-200',
        },
        info: {
            bg: 'bg-slate-50/50',
            border: 'border-slate-100',
            iconBg: 'bg-slate-100',
            iconColor: 'text-slate-600',
            btn: 'bg-slate-900 hover:bg-slate-800 text-white shadow-slate-200',
        },
    };

    const currentStyle = styles[variant];

    return (
        <div className={`glass-card p-12 text-center space-y-6 ${currentStyle.bg} border ${currentStyle.border} max-w-lg mx-auto`}>
            <div className={`w-20 h-20 ${currentStyle.iconBg} ${currentStyle.iconColor} rounded-3xl flex items-center justify-center mx-auto shadow-inner`}>
                <GuardianShield size={40} />
            </div>

            <div className="space-y-3">
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                    {title}
                </h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed">
                    {description}
                </p>
            </div>

            {onAction && (
                <button
                    onClick={onAction}
                    className={`px-8 py-4 ${currentStyle.btn} text-[10px] font-black uppercase tracking-widest rounded-2xl active:scale-95 transition-all shadow-lg hover:shadow-xl`}
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
};
