'use client';

import { GuardianSpinner } from '@/components/ui/GuardianSpinner';

export default function Loading() {
    return (
        <div className="h-screen w-full flex items-center justify-center bg-white/50 backdrop-blur-sm">
            <GuardianSpinner
                size="lg"
                message="Establishing Secure Connection..."
            />
        </div>
    );
}
