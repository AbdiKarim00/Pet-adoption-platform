'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import { VerificationReview } from '@/components/admin/VerificationReview';
import Link from 'next/link';

export default function VerificationReviewPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const organizationId = params.id as string;

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    } else if (status === 'authenticated' && session?.user?.role !== 'admin') {
      router.push('/');
    }
  }, [status, session, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!session || session.user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b-2 border-gray-300 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <Link
              href="/admin"
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 border-2 border-gray-400"
            >
              ← Back to Dashboard
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Verification Review</h1>
              <p className="text-gray-600 mt-1">Review organization verification request</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <VerificationReview organizationId={organizationId} />
      </div>
    </div>
  );
}
