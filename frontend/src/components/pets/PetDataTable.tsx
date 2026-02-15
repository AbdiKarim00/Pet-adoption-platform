import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { PetListing } from '@/types';
import { GuardianShield, LocationPin, PawIcon, DocumentIcon } from '../ui/Icons';
import { getFallbackImage } from '@/lib/images';

interface PetDataTableProps {
    pets: PetListing[];
    density?: 'compact' | 'comfortable';
}

export const PetDataTable: React.FC<PetDataTableProps> = ({
    pets,
    density = 'comfortable'
}) => {
    const [sortField, setSortField] = useState<string>('name');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

    const handleSort = (field: string) => {
        if (field === sortField) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('asc');
        }
    };

    const getSortIcon = (field: string) => {
        if (sortField !== field) return <span className="opacity-20">↕</span>;
        return sortOrder === 'asc' ? '↑' : '↓';
    };

    return (
        <div className="glass-card overflow-hidden bg-white shadow-xl shadow-indigo-500/5 ring-1 ring-slate-100">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Profile</th>
                            <th
                                className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 cursor-pointer hover:text-indigo-600 transition-colors"
                                onClick={() => handleSort('name')}
                            >
                                Identity {getSortIcon('name')}
                            </th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Species</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Location</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Status</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {pets.map((pet) => (
                            <tr
                                key={pet.id}
                                className={`group hover:bg-indigo-50/30 transition-colors ${density === 'compact' ? 'h-16' : 'h-24'}`}
                            >
                                <td className="px-6 py-2">
                                    <div className={`relative rounded-xl overflow-hidden shadow-inner bg-slate-100 transition-all group-hover:scale-105 ${density === 'compact' ? 'w-10 h-10' : 'w-14 h-14'}`}>
                                        <Image
                                            src={pet.photos?.[0] || getFallbackImage(pet.id)}
                                            alt={pet.name}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                </td>
                                <td className="px-6 py-2">
                                    <div className="flex flex-col">
                                        <Link href={`/pets/${pet.id}`} className="text-sm font-black text-slate-800 hover:text-indigo-600 transition-colors uppercase tracking-tight">
                                            {pet.name}
                                        </Link>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{pet.breed || 'Regional Mix'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-2">
                                    <div className="flex items-center gap-2">
                                        <PawIcon size={14} className="text-peach-400" />
                                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{pet.species}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-2">
                                    <div className="flex items-center gap-2">
                                        <LocationPin size={14} className="text-indigo-400" />
                                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{pet.county_name || 'Kenya'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-2">
                                    <div className="flex flex-col gap-1">
                                        <span className={`badge-premium ${pet.status === 'available' ? 'badge-verified' : 'bg-slate-100 text-slate-400'
                                            } w-fit`}>
                                            {pet.status === 'available' ? 'Active' : pet.status.toUpperCase()}
                                        </span>
                                        {pet.organization_name && (
                                            <span className="text-[8px] font-bold text-slate-400 flex items-center gap-1">
                                                <GuardianShield size={10} />
                                                {pet.organization_name}
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-2 text-right">
                                    <Link href={`/pets/${pet.id}`}>
                                        <button className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-600 hover:border-indigo-100 hover:text-indigo-600 transition-all shadow-sm">
                                            <DocumentIcon size={14} />
                                            Mission Profile
                                        </button>
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
