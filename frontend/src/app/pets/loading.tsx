import { GuardianSpinner } from '@/components/ui/GuardianSpinner';

export default function Loading() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50/50">
            <GuardianSpinner message="Accessing Secure Registry Database..." fullScreen />
        </div>
    );
}
