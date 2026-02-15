'use client';

import { useEffect, useState } from 'react';
import { OrganizationCard } from '@/components/OrganizationCard';
import { Card } from '@/components/ui/Card';
import { apiClient } from '@/lib/api';
import { OrganizationProfile } from '@/types';
import { GuardianSpinner } from '@/components/ui/GuardianSpinner';
import { GuardianShield, LocationPin, CloseIcon, GridIcon } from '@/components/ui/Icons';
import { MapCoordinateCenter } from '@/components';
import { MainLayout } from '@/components/layout/MainLayout';
import { Modal } from '@/components/ui/Modal';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<OrganizationProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrg, setSelectedOrg] = useState<OrganizationProfile | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'map' | 'grid'>('map');

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      const response = await apiClient.get<{ organizations: OrganizationProfile[], count: number }>(
        API_ENDPOINTS.ORGANIZATIONS.LIST
      );
      setOrganizations(response.data.organizations);
    } catch (error) {
      logger.apiError(API_ENDPOINTS.ORGANIZATIONS.LIST, error as Error);
      setError('Failed to load organizations');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOrg = (org: OrganizationProfile) => {
    setSelectedOrg(org);
    setIsDrawerOpen(true);
    setIsModalOpen(true);
  };

  if (loading) {
    return <GuardianSpinner message="Synchronizing Rescue Network..." fullScreen />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Card className="max-w-md">
          <Card.Body>
            <div className="text-center">
              <svg className="w-12 h-12 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Organizations</h2>
              <p className="text-gray-600">{error}</p>
            </div>
          </Card.Body>
        </Card>
      </div>
    );
  }

  return (
    <MainLayout>
      <div className="h-screen flex flex-col bg-white overflow-hidden pt-20 md:pt-24">
        {/* Header Section - Minimalistic */}
        <div className="px-6 py-8 md:px-12 flex items-center justify-between bg-white border-b border-slate-50 shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-indigo-50 text-indigo-600">
              <GuardianShield size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Rescue <span className="text-indigo-600">Network</span></h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Verified Network Hub</p>
            </div>
          </div>
          <div className="flex items-center bg-slate-100 p-1">
            <button
              onClick={() => setViewMode('map')}
              className={`p-2 transition-all ${viewMode === 'map' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <LocationPin size={18} />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 transition-all ${viewMode === 'grid' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <GridIcon size={18} />
            </button>
          </div>
        </div>

        {/* Main View Area */}
        <div className="flex-1 relative overflow-hidden">
          {viewMode === 'map' ? (
            <div className="absolute inset-0">
              <MapCoordinateCenter
                organizations={organizations}
                onSelectOrganization={handleSelectOrg}
                selectedId={selectedOrg?.id}
              />
            </div>
          ) : (
            <div className="absolute inset-0 overflow-y-auto bg-slate-50/30 p-8 md:p-12">
              <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {organizations.map((org) => (
                    <OrganizationCard
                      key={org.id}
                      organization={org}
                      showDescription={true}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Desktop Sidebar - Statistics Overlay */}
          <div className="hidden lg:block absolute top-6 right-6 w-80 z-20">
            <div className="bg-white/95 backdrop-blur-2xl shadow-3xl flex flex-col overflow-hidden border border-slate-100">
              <div className="p-6 border-b border-slate-50 shrink-0">
                <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Network Statistics</h2>
              </div>
              <div className="p-6 space-y-8">
                <div>
                  <div className="text-3xl font-black text-slate-900">{organizations.length}</div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Verified Entities</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xl font-black text-indigo-600">{organizations.filter(o => o.organization_type === 'shelter').length}</div>
                    <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Shelters</div>
                  </div>
                  <div>
                    <div className="text-xl font-black text-savannah-600">{organizations.filter(o => o.organization_type === 'independent_rescuer' || o.organization_type === 'ngo').length}</div>
                    <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Rescuers & NGOs</div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-50">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Regional Coverage</span>
                    <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">Active</span>
                  </div>
                  <div className="space-y-3">
                    {['Nairobi', 'Mombasa', 'Kisumu'].map(city => {
                      const count = organizations.filter(o => o.physical_address.includes(city)).length;
                      if (count === 0) return null;
                      return (
                        <div key={city} className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-600">{city}</span>
                          <div className="h-1 flex-1 mx-4 bg-slate-50">
                            <div
                              className="h-full bg-indigo-500"
                              style={{ width: `${(count / organizations.length) * 100}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-black text-slate-900">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Bottom Sheet */}
          <div className={`lg:hidden fixed inset-x-0 bottom-0 z-[70] transition-transform duration-500 ease-[var(--ease-guardian)] ${isDrawerOpen && selectedOrg ? 'translate-y-0' : 'translate-y-full pointer-events-none'}`}>
            <div className="absolute inset-0 bg-slate-950/20 backdrop-blur-sm -top-[200vh] pointer-events-auto" onClick={() => setIsDrawerOpen(false)} />
            <div className="relative bg-white p-8 shadow-3xl pointer-events-auto">
              <div className="w-12 h-1.5 bg-slate-100 mx-auto mb-8" />
              {selectedOrg && (
                <div className="space-y-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 text-[9px] font-black uppercase tracking-widest">
                        <GuardianShield size={12} />
                        SHIELD SECURE
                      </div>
                      <h2 className="text-2xl font-black text-slate-900 tracking-tight">{selectedOrg.organization_name}</h2>
                    </div>
                    <button onClick={() => setIsDrawerOpen(false)} className="p-2 bg-slate-50 text-slate-400">
                      <CloseIcon size={20} />
                    </button>
                  </div>
                  <OrganizationCard organization={selectedOrg} showDescription />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Modal for Profile Details */}
      {selectedOrg && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          className="max-w-3xl"
        >
          <Modal.Header onClose={() => setIsModalOpen(false)}>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                <GuardianShield size={20} />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Verified Network Member</span>
                <h2 className="text-xl font-black text-slate-900">{selectedOrg.organization_name}</h2>
              </div>
            </div>
          </Modal.Header>
          <Modal.Body>
            <div className="p-2">
              <OrganizationCard organization={selectedOrg} showDescription />
            </div>
          </Modal.Body>
        </Modal>
      )}
    </MainLayout>
  );
}
