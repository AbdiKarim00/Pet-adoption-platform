'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { PetListing } from '@/types';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { GuardianSpinner, GuardianErrorState } from '@/components';
import { MainLayout } from '@/components/layout/MainLayout';
import { getFallbackImage } from '@/lib/images';
import { VerifiedBadge } from '@/components/VerifiedBadge';
import {
  GuardianShield,
  RegistrySearch,
  PawIcon,
  WarmHeart,
  LocationPin,
  DocumentIcon
} from '@/components/ui/Icons';

export default function PetDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [pet, setPet] = useState<PetListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  const petId = params.id as string;

  const fetchPetDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get<{ listing: PetListing }>(API_ENDPOINTS.LISTINGS.DETAIL(petId));
      setPet(response.data.listing);
    } catch (err) {
      logger.apiError(API_ENDPOINTS.LISTINGS.DETAIL(petId), err as Error, { petId });
      setError('Failed to load pet details. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [petId]);

  useEffect(() => {
    if (petId) {
      fetchPetDetails();
    }
  }, [petId, fetchPetDetails]); // Dependency on petId and the memoized fetchPetDetails function

  const getAge = () => {
    if (!pet) return 'Age unknown';
    const years = pet.age_years || 0;
    const months = pet.age_months || 0;

    if (years === 0 && months === 0) return 'Age unknown';
    if (years === 0) return `${months} month${months !== 1 ? 's' : ''}`;
    if (months === 0) return `${years} year${years !== 1 ? 's' : ''}`;
    return `${years} year${years !== 1 ? 's' : ''}, ${months} month${months !== 1 ? 's' : ''}`;
  };

  const getStatusBadge = () => {
    if (!pet) return null;

    const statusConfig = {
      available: { label: 'Active Registry', class: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
      pending: { label: 'Protocol Pending', class: 'bg-amber-50 text-amber-600 border-amber-100' },
      adopted: { label: 'Mission Complete', class: 'bg-slate-100 text-slate-500 border-slate-200' },
      fostered: { label: 'Sanctuary Placed', class: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
    };

    const config = statusConfig[pet.status];
    return (
      <span className={`px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${config.class}`}>
        {config.label}
      </span>
    );
  };

  const canEdit =
    status === 'authenticated' &&
    pet?.organization?.user_id === session?.user?.id;

  const canApply =
    status === 'authenticated' &&
    session?.user?.role === 'adopter' &&
    pet?.status === 'available';

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center p-24">
          <GuardianSpinner message="Retrieving Mission Biography from Secure Vault..." />
        </div>
      </MainLayout>
    );
  }

  if (error || !pet) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center p-6 md:p-24">
          <GuardianErrorState
            title="Identity Verified but Inaccessible"
            description={error || 'This registry segment is currently sealed or does not exist in the active database.'}
            actionLabel="Return to Registry"
            onAction={() => router.push('/pets')}
          />
        </div>
      </MainLayout>
    );
  }

  const photos = pet.photos && pet.photos.length > 0 ? pet.photos : [getFallbackImage(pet.id)];

  return (
    <MainLayout>
      <div className="min-h-screen bg-slate-50/50 pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-12 md:pt-16">
          {/* Print Letterhead */}
          <div className="hidden print:flex flex-col border-b-2 border-slate-900 pb-6 mb-8">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-900 text-white flex items-center justify-center rounded-lg">
                  <GuardianShield size={32} />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight m-0">PawsConnect</h1>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold">Official Protocol Registry</p>
                </div>
              </div>
              <div className="text-right">
                <h2 className="text-lg font-black uppercase tracking-widest text-slate-900 m-0">Mission Profile</h2>
                <p className="text-xs font-mono text-slate-500 mt-1">REF: {pet.id.split('-')[0].toUpperCase()}</p>
                <p className="text-xs font-mono text-slate-500">DATE: {new Date().toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Back Button */}
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors mb-12 group print:hidden"
          >
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest">Back to Registry Search</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left: Gallery and Mission */}
            <div className="lg:col-span-8 space-y-12">
              <div className="glass-card overflow-hidden bg-white shadow-3xl shadow-indigo-500/5 p-4 ring-1 ring-slate-100">
                {pet.is_featured && (
                  <div className="inline-flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-full absolute top-8 left-8 z-10 text-[9px] font-black uppercase tracking-[0.2em] shadow-xl">
                    <GuardianShield size={14} />
                    Verified Featured
                  </div>
                )}

                {/* Main Photo Gallery */}
                <div className="relative aspect-[4/3] md:aspect-video rounded-[2.5rem] overflow-hidden bg-slate-100">
                  <Image
                    src={photos[selectedPhotoIndex]}
                    alt={`${pet.name} - Registry Profile`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent" />
                </div>

                {/* Thumbnails */}
                {photos.length > 1 && (
                  <div className="mt-6 flex gap-3 overflow-x-auto pb-2 px-2">
                    {photos.map((photo, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedPhotoIndex(index)}
                        className={`relative h-24 w-24 flex-shrink-0 rounded-3xl overflow-hidden transition-all duration-500 ${selectedPhotoIndex === index
                          ? 'ring-4 ring-indigo-500 ring-offset-4 scale-105'
                          : 'opacity-60 ring-1 ring-slate-200 hover:opacity-100'
                          }`}
                      >
                        <Image
                          src={photo}
                          alt={`${pet.name} thumbnail`}
                          fill
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Biography Details */}
              <div className="glass-card p-12 space-y-8 bg-white shadow-xl shadow-indigo-500/5 ring-1 ring-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                    <WarmHeart size={24} />
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight">Mission Biography</h2>
                </div>
                <div className="text-lg text-slate-600 font-medium leading-[1.8] space-y-6">
                  {pet.description.split('\n').map((para, i) => (
                    para && <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Identity Metadata */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-8">
              <div className="glass-card p-10 bg-white shadow-3xl shadow-indigo-500/10 ring-1 ring-slate-100 space-y-10">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h1 className="text-5xl font-black text-slate-950 tracking-tighter leading-none">{pet.name}</h1>
                    {getStatusBadge()}
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50/50 rounded-2xl border border-indigo-100 w-fit">
                    <GuardianShield size={14} className="text-indigo-600" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-700">Identity Verified</span>
                  </div>
                </div>

                <div className="space-y-6 border-y border-slate-100 py-8">
                  {[
                    { label: 'Species Protocol', val: pet.species, icon: <RegistrySearch size={18} /> },
                    { label: 'Bloodline/Breed', val: pet.breed || 'Regional Mix', icon: <PawIcon size={18} /> },
                    { label: 'Chronology', val: getAge(), icon: <WarmHeart size={18} /> },
                    { label: 'Dimension/Size', val: pet.size, icon: <GuardianShield size={18} /> },
                    { label: 'Deployment Hub', val: pet.location, icon: <LocationPin size={18} /> },
                  ].map((meta, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                        {meta.icon}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">{meta.label}</span>
                        <span className="text-sm font-black text-slate-800 uppercase tracking-tight">{meta.val}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Organization Details */}
                {pet.organization && (
                  <div className="bg-slate-50 rounded-3xl p-6 space-y-4">
                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">Guardian Station</span>
                    <div className="flex items-center justify-between">
                      <Link
                        href={`/organizations/${pet.organization.id}`}
                        className="text-sm font-black text-indigo-600 hover:text-indigo-800 transition-colors uppercase tracking-tight"
                      >
                        {pet.organization.organization_name}
                      </Link>
                      {pet.organization.verification_status === 'verified' && (
                        <VerifiedBadge size="sm" />
                      )}
                    </div>
                  </div>
                )}

                {/* Action Protocols */}
                <div className="space-y-4 print:hidden">
                  <button
                    onClick={() => window.print()}
                    className="w-full py-5 bg-white border border-indigo-100 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-indigo-50 transition-all flex items-center justify-center gap-3 shadow-sm"
                  >
                    <DocumentIcon size={16} />
                    Generate Mission Profile
                  </button>

                  {canApply && (
                    <Link href={`/applications/create?petId=${pet.id}`} className="block">
                      <button className="btn-premium-primary w-full py-6 text-xs shadow-2xl shadow-indigo-500/20">
                        Initiate Adoption Protocol
                      </button>
                    </Link>
                  )}

                  {canEdit && (
                    <div className="grid grid-cols-2 gap-4">
                      <Link href={`/pets/${pet.id}/edit`} className="block">
                        <button className="w-full py-5 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest rounded-2xl hover:bg-slate-800 transition-colors">
                          Modify Record
                        </button>
                      </Link>
                      <Link href={`/pets/${pet.id}/manage`} className="block">
                        <button className="w-full py-5 bg-white border border-slate-200 text-slate-600 text-[9px] font-black uppercase tracking-widest rounded-2xl hover:bg-slate-50 transition-colors">
                          Manage Hub
                        </button>
                      </Link>
                    </div>
                  )}

                  {!canApply && !canEdit && pet.status === 'available' && (
                    <div className="bg-amber-50 rounded-2xl p-6 text-center border border-amber-100">
                      <p className="text-[10px] font-black text-amber-700 uppercase tracking-widest mb-3">Authentication Required</p>
                      <Link href="/auth/login" className="text-[11px] font-bold text-indigo-600 underline">
                        Sign as Guardian Adopter
                      </Link>
                      <span className="text-[11px] font-medium text-slate-500"> to access the application vault.</span>
                    </div>
                  )}
                </div>

                {/* Print-only Footer */}
                <div className="hidden print:block fixed bottom-0 left-0 right-0 px-10 pb-8 bg-white border-t-2 border-slate-100">
                  <div className="flex justify-between items-center pt-4">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                      Confidential • Mission Document • Authorized Eyes Only
                    </span>
                    <span className="text-[9px] font-mono text-slate-300">
                      Page 1 of 1
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Global Print Styles */}
      <style jsx global>{`
        @media print {
          @page {
            margin: 0;
            size: auto;
          }
          body {
            background: white !important;
            color: black !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .MainLayout {
            padding: 0 !important;
          }
          /* Hide interactive/web elements */
          header, footer, nav, .print\:hidden, .group, button:not([class*="print"]), a[href^="/"] {
            display: none !important;
          }

          /* Reset layout containers */
          .min-h-screen {
            min-height: auto !important;
            padding: 0 !important;
            background: white !important;
          }
          .max-w-7xl {
            max-width: 100% !important;
            margin: 0 !important;
            padding: 40px !important;
          }

          /* Force Grid for 2-column layout */
          .grid {
            display: grid !important;
            grid-template-columns: 300px 1fr !important;
            gap: 40px !important;
            align-items: start !important;
          }
          
          /* Left Column (Photo & Meta) */
          .lg\:col-span-8 {
            grid-column: 2 !important;
            order: 2 !important;
            width: 100% !important;
          }
          .lg\:col-span-4 {
            grid-column: 1 !important;
            order: 1 !important;
            position: static !important;
            width: 100% !important;
            display: block !important;
          }

          /* Card Styling Removal for Print */
          .glass-card {
            background: transparent !important;
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
            ring: 0 !important;
          }

          /* Typography refinement */
          p, h1, h2, h3, span {
            color: #000 !important;
            text-shadow: none !important;
          }
          h1 { font-size: 32px !important; margin-bottom: 10px !important; }
          h2 { font-size: 18px !important; border-bottom: 2px solid #000; padding-bottom: 5px; margin-bottom: 15px !important; text-transform: uppercase; letter-spacing: 0.1em; }
          p { font-size: 11pt !important; line-height: 1.5 !important; text-align: justify; }

          /* Photo adjustment */
          .relative.aspect-video {
             aspect-ratio: 1/1 !important;
             border-radius: 12px !important;
             border: 1px solid #ddd !important;
             height: 300px !important;
             width: 300px !important;
             margin-bottom: 20px !important;
          }
        }
      `}</style>
    </MainLayout>
  );
}
