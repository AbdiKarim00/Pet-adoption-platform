'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { GuardianSpinner, GuardianErrorState } from '@/components';
import { MainLayout } from '@/components/layout/MainLayout';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SearchBar, SearchFilters, PetCard } from '@/components/pets';
import { PetListing, SearchFilters as SearchFiltersType } from '@/types';
import { RegistrySearch, GuardianShield, LocationPin, CloseIcon, GridIcon, TableIcon } from '@/components/ui/Icons';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS, buildUrl } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { Pagination } from '@/components/ui/Pagination';
import { PetDataTable } from '@/components/pets/PetDataTable';

export default function PetsPage() {
  const { data: session, status } = useSession();
  const [pets, setPets] = useState<PetListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<SearchFiltersType>({});
  const [sortBy, setSortBy] = useState<'recent' | 'name'>('recent');
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Pagination & View Mode State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [totalItems, setTotalItems] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [density, setDensity] = useState<'compact' | 'comfortable'>('comfortable');

  const canCreateListing =
    status === 'authenticated' &&
    session?.user?.role &&
    ['shelter_staff', 'rescuer'].includes(session.user.role);

  const fetchPets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params: Record<string, string | number> = {};
      if (filters.species) params.species = filters.species;
      if (filters.breed) params.breed = filters.breed;
      if (filters.size) params.size = filters.size;
      if (filters.location) params.location = filters.location;
      if (filters.county_id) params.county_id = filters.county_id;
      if (filters.sub_county_id) params.sub_county_id = filters.sub_county_id;
      if (filters.keyword) params.keyword = filters.keyword;
      if (filters.age_min !== undefined) params.age_min = filters.age_min;
      if (filters.age_max !== undefined) params.age_max = filters.age_max;
      params.page = currentPage;
      params.limit = itemsPerPage;
      params.sort = sortBy;

      const url = buildUrl(API_ENDPOINTS.LISTINGS.SEARCH, params);
      const response = await apiClient.get<{ listings: PetListing[], count: number }>(url);
      setPets(response.data.listings);
      setTotalItems(response.data.count);
    } catch (err) {
      logger.apiError(API_ENDPOINTS.LISTINGS.SEARCH, err as Error, { filters, currentPage });
      setError('Failed to load pet listings. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, currentPage, itemsPerPage]);

  useEffect(() => {
    fetchPets();
  }, [fetchPets]);

  const handleSearch = (keyword: string) => {
    setFilters({ ...filters, keyword });
    setCurrentPage(1); // Reset to first page on search
  };

  const handleFilterChange = (newFilters: SearchFiltersType) => {
    setFilters(newFilters);
    setCurrentPage(1); // Reset to first page on filter change
  };

  const handleResetFilters = () => {
    setFilters({});
    setCurrentPage(1);
  };

  return (
    <ErrorBoundary>
      <MainLayout>
      <div className="min-h-screen bg-slate-50/50 pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-12 md:pt-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                <RegistrySearch size={14} />
                Guardian Network Live
              </div>
              <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter leading-none">
                Active <span className="text-indigo-600">Registry</span>
              </h1>
              <p className="text-lg text-slate-500 font-medium max-w-xl">
                Browse every soul in our secure registry. Every entry is verified for medical and history transparency.
              </p>
            </div>
            {canCreateListing && (
              <Link href="/pets/create">
                <button className="btn-premium-primary px-10 py-5 text-[10px] flex items-center gap-3">
                  <GuardianShield size={16} />
                  Initiate New Listing
                </button>
              </Link>
            )}
          </div>

          {/* Search & Mobile Filter Toggle */}
          <div className="mb-12 flex flex-col md:flex-row gap-4">
            <div className="flex-1 glass-card p-2 md:p-3 overflow-hidden bg-white shadow-xl shadow-indigo-500/5 ring-1 ring-slate-100">
              <SearchBar
                onSearch={handleSearch}
                initialValue={filters.keyword}
              />
            </div>
            <button
              onClick={() => setIsMobileFiltersOpen(true)}
              className="lg:hidden flex items-center justify-center gap-3 px-6 py-5 bg-white border border-slate-100 rounded-3xl text-[10px] font-black uppercase tracking-widest text-slate-700 active:scale-95 transition-transform shadow-sm"
            >
              <LocationPin size={18} className="text-indigo-600" />
              Adjust Protocol Filters
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            {/* Filters Sidebar - Desktop */}
            <div className="hidden lg:block lg:col-span-1">
              <SearchFilters
                filters={filters}
                onFilterChange={handleFilterChange}
                onReset={handleResetFilters}
              />
            </div>

            {/* Results */}
            <div className="lg:col-span-3 space-y-12">
              {/* Toolbar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  {loading ? 'Scanning Registry...' : `${totalItems} Protégés Registered`}
                </p>

                <div className="flex items-center gap-6">
                  {/* View Switcher */}
                  <div className="flex items-center bg-slate-100 p-1 rounded-xl">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                      title="Grid View"
                    >
                      <GridIcon size={18} />
                    </button>
                    <button
                      onClick={() => setViewMode('table')}
                      className={`p-2 rounded-lg transition-all ${viewMode === 'table' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                      title="Table View"
                    >
                      <TableIcon size={18} />
                    </button>
                  </div>

                  {/* Density Toggle (only for table) */}
                  {viewMode === 'table' && (
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Density</span>
                      <select
                        className="bg-transparent text-[10px] font-black uppercase tracking-widest text-indigo-600 outline-none cursor-pointer"
                        value={density}
                        onChange={(e) => setDensity(e.target.value as 'comfortable' | 'compact')}
                      >
                        <option value="comfortable">Comfortable</option>
                        <option value="compact">Compact</option>
                      </select>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sort Protocol</span>
                    <select
                      className="select-premium !py-1.5 !px-4 !rounded-lg text-[10px] font-black uppercase tracking-widest text-indigo-600 outline-none cursor-pointer bg-white border-slate-100"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as 'recent' | 'name')}
                    >
                      <option value="recent">Most Recent</option>
                      <option value="name">A-Z Identity</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Main Content Area */}
              <div className="min-h-[40vh] relative">
                {/* Error State */}
                {error && (
                  <div className="py-12">
                    <GuardianErrorState
                      title="Protocol Interrupted"
                      description={error}
                      actionLabel="Re-establish Connection"
                      onAction={fetchPets}
                    />
                  </div>
                )}

                {/* Loading State */}
                {loading && (
                  <div className="py-24 flex flex-col items-center justify-center space-y-6">
                    <GuardianSpinner message="Accessing Secure Registry Database..." />
                  </div>
                )}

                {/* Data Display */}
                {!loading && !error && pets.length > 0 && (
                  viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                      {pets.map((pet) => (
                        <PetCard key={pet.id} pet={pet} />
                      ))}
                    </div>
                  ) : (
                    <PetDataTable pets={pets} density={density} />
                  )
                )}

                {/* Empty State */}
                {!loading && !error && pets.length === 0 && (
                  <div className="glass-card p-24 text-center space-y-8 bg-white border-dashed border-2 border-slate-100">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto opacity-40">
                      <RegistrySearch size={48} className="text-slate-300" />
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-3xl font-black text-slate-800 tracking-tight">Empty Registry Segment</h3>
                      <p className="text-slate-500 font-medium max-w-sm mx-auto leading-relaxed">
                        No results matched your mission criteria. Try broadening your search or resetting the protocol.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Pagination */}
              {!loading && !error && pets.length > 0 && (
                <div className="pt-8 border-t border-slate-100">
                  <Pagination
                    currentPage={currentPage}
                    totalItems={totalItems}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                    onItemsPerPageChange={(limit) => {
                      setItemsPerPage(limit);
                      setCurrentPage(1);
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <div className={`fixed inset-0 z-[70] lg:hidden transition-opacity duration-500 ${isMobileFiltersOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-slate-950/30 backdrop-blur-sm" onClick={() => setIsMobileFiltersOpen(false)} />
        <div className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-[3rem] p-8 transition-transform duration-500 ease-[var(--ease-guardian)] ${isMobileFiltersOpen ? 'translate-y-0' : 'translate-y-full'}`}>
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Mission Filters</h3>
            <button onClick={() => setIsMobileFiltersOpen(false)} className="p-2 text-slate-400">
              <CloseIcon size={24} />
            </button>
          </div>
          <div className="max-h-[60vh] overflow-y-auto pb-12">
            <SearchFilters
              filters={filters}
              onFilterChange={(f) => {
                handleFilterChange(f);
              }}
              onReset={handleResetFilters}
            />
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-white via-white to-transparent">
            <button
              onClick={() => setIsMobileFiltersOpen(false)}
              className="w-full py-5 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-3xl shadow-xl shadow-indigo-200"
            >
              Apply Mission Parameters
            </button>
          </div>
        </div>
      </div>
    </MainLayout>
    </ErrorBoundary>
  );
}
