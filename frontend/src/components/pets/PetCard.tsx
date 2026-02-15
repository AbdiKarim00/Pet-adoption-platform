'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { PetListing } from '@/types';
import { VerifiedBadge } from '@/components/VerifiedBadge';
import { LocationPin, PawIcon, GuardianShield } from '../ui/Icons';
import { getFallbackImage } from '@/lib/images';
import { PET_CARD_LABELS } from '@/lib/constants';
import { logger } from '@/lib/logger';

interface PetCardProps {
  pet: PetListing;
  className?: string;
}

export const PetCard: React.FC<PetCardProps> = ({ pet, className = '' }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  const getAge = () => {
    if (!pet.age_months) return PET_CARD_LABELS.AGE_UNKNOWN;
    const years = Math.floor(pet.age_months / 12);
    const months = pet.age_months % 12;
    if (years > 0) return `${years}${PET_CARD_LABELS.AGE_YEARS} ${months}${PET_CARD_LABELS.AGE_MONTHS}`;
    return `${months} ${PET_CARD_LABELS.AGE_MONTHS_FULL}`;
  };

  const getStatusBadge = () => {
    const statusConfig = {
      available: { label: PET_CARD_LABELS.STATUS.AVAILABLE, class: 'badge-verified' },
      pending: { label: PET_CARD_LABELS.STATUS.PENDING, class: 'badge-pending' },
      adopted: { label: PET_CARD_LABELS.STATUS.ADOPTED, class: 'bg-slate-100 text-slate-400' },
      fostered: { label: PET_CARD_LABELS.STATUS.FOSTERED, class: 'bg-indigo-50 text-indigo-500' },
    };

    const config = statusConfig[pet.status] || statusConfig.available;
    return (
      <span className={`badge-premium ${config.class} flex items-center gap-1.5`}>
        {pet.status === 'available' && <GuardianShield size={10} />}
        {config.label}
      </span>
    );
  };

  const photoUrl = pet.photos && pet.photos.length > 0
    ? pet.photos[0]
    : getFallbackImage(pet.id);

  const displayUrl = imageError ? getFallbackImage(pet.id) : photoUrl;

  const handleImageError = () => {
    logger.warn('Image failed to load', { petId: pet.id, photoUrl });
    setImageError(true);
    setImageLoading(false);
  };

  const handleImageLoad = () => {
    setImageLoading(false);
  };

  return (
    <div className={`glass-card overflow-hidden hover-lift-spring flex flex-col group ${className}`}>
      <Link href={`/pets/${pet.id}`} className="relative h-72 w-full overflow-hidden block">
        {imageLoading && (
          <div className="absolute inset-0 bg-slate-100 animate-pulse flex items-center justify-center">
            <PawIcon size={48} className="text-slate-300 animate-bounce" />
          </div>
        )}
        <Image
          src={displayUrl}
          alt={pet.name}
          fill
          className="object-cover transition-transform duration-1000 ease-[var(--ease-guardian)] group-hover:scale-110"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          onError={handleImageError}
          onLoad={handleImageLoad}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        <div className="absolute bottom-4 left-4 right-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-4 py-2 text-[9px] font-black text-white uppercase tracking-widest flex items-center gap-2">
            <LocationPin size={12} />
            {pet.county_name || PET_CARD_LABELS.DEFAULT_LOCATION}
          </div>
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col space-y-4 bg-gradient-to-b from-transparent to-indigo-50/10">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <Link href={`/pets/${pet.id}`}>
              <h3 className="text-3xl font-black text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors duration-500">
                {pet.name}
              </h3>
            </Link>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <PawIcon size={12} className="text-peach-400" />
              {pet.species} • {pet.breed || PET_CARD_LABELS.DEFAULT_BREED}
            </p>
          </div>
          {getStatusBadge()}
        </div>

        <div className="grid grid-cols-2 gap-3 py-4 border-y border-indigo-100/30">
          <div className="flex flex-col gap-1">
            <span className="text-[7px] font-black text-slate-300 uppercase tracking-widest">{PET_CARD_LABELS.LABELS.LIFE_SPAN}</span>
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-600 uppercase">
              <span className="w-6 h-6 rounded-xl bg-indigo-50 flex items-center justify-center text-xs shadow-inner">⏳</span>
              {getAge()}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[7px] font-black text-slate-300 uppercase tracking-widest">{PET_CARD_LABELS.LABELS.DIMENSION}</span>
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-600 uppercase">
              <span className="w-6 h-6 rounded-xl bg-peach-50 flex items-center justify-center text-xs shadow-inner">⚖️</span>
              {pet.size || PET_CARD_LABELS.DEFAULT_SIZE}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {pet.organization_name && (
            <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-slate-50 shadow-sm group/shelter hover:border-indigo-100 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-50 to-indigo-100 flex items-center justify-center text-indigo-500 shadow-inner group-hover/shelter:scale-110 transition-transform">
                <GuardianShield size={16} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">{PET_CARD_LABELS.LABELS.SHELTER_GUARDIAN}</span>
                <span className="text-[11px] font-black text-slate-700 flex items-center gap-1.5 truncate">
                  {pet.organization_name}
                  <VerifiedBadge size="sm" />
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="pt-2">
          <Link href={`/pets/${pet.id}`} className="w-full block">
            <button className="btn-cute w-full py-4 text-[9px] shadow-lg shadow-peach-500/5 hover:shadow-peach-500/15">
              {PET_CARD_LABELS.LABELS.READ_MISSION}
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};
