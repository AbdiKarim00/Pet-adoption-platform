'use client';

import { useState, useMemo } from 'react';
import Map, { Marker, NavigationControl, FullscreenControl, GeolocateControl, Popup } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { OrganizationProfile } from '@/types';
import { GuardianShield } from '../ui/Icons';

interface MapCoordinateCenterProps {
    organizations: OrganizationProfile[];
    onSelectOrganization?: (org: OrganizationProfile) => void;
    selectedId?: string | null;
}

export const MapCoordinateCenter: React.FC<MapCoordinateCenterProps> = ({
    organizations,
    onSelectOrganization,
    selectedId,
}) => {
    const [viewState, setViewState] = useState({
        latitude: 0.0236, // Centered on Kenya
        longitude: 37.9062,
        zoom: 6,
    });

    const [popupInfo, setPopupInfo] = useState<OrganizationProfile | null>(null);

    const markers = useMemo(() =>
        organizations
            .filter(org => org.latitude && org.longitude)
            .map(org => (
                <Marker
                    key={org.id}
                    latitude={org.latitude!}
                    longitude={org.longitude!}
                    anchor="bottom"
                    onClick={e => {
                        e.originalEvent.stopPropagation();
                        setPopupInfo(org);
                        // onSelectOrganization?.(org); // Removed to prevent auto-opening modal
                    }}
                >
                    <div className={`relative group cursor-pointer transition-all duration-300 transform hover:scale-110 ${selectedId === org.id ? 'scale-110' : ''}`}>
                        <div className="w-10 h-12 flex items-center justify-center">
                            <svg viewBox="0 0 40 48" className="absolute inset-0 w-full h-full drop-shadow-md">
                                <path
                                    d="M20 44c0 0-16-9-16-24a16 16 0 1 1 32 0c0 15-16 24-16 24z"
                                    fill={selectedId === org.id ? '#6366f1' : 'white'}
                                    stroke={selectedId === org.id ? '#4f46e5' : '#f1f5f9'}
                                    strokeWidth="1.5"
                                />
                            </svg>
                            <div className="relative z-10 mb-2">
                                <GuardianShield
                                    size={18}
                                    className={selectedId === org.id ? 'text-white' : 'text-indigo-600'}
                                    strokeWidth={3}
                                />
                            </div>
                        </div>
                    </div>
                </Marker>
            )),
        [organizations, selectedId]
    );

    return (
        <div className="relative w-full h-full overflow-hidden border border-slate-100 shadow-2xl shadow-indigo-500/5">
            <Map
                {...viewState}
                onMove={evt => setViewState(evt.viewState)}
                mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
                style={{ width: '100%', height: '100%' }}
            >
                <NavigationControl position="bottom-right" />
                <GeolocateControl position="bottom-right" />
                <FullscreenControl position="top-right" />

                {markers}

                {popupInfo && (
                    <Popup
                        anchor="bottom"
                        offset={40}
                        longitude={popupInfo.longitude!}
                        latitude={popupInfo.latitude!}
                        onClose={() => setPopupInfo(null)}
                        closeButton={false}
                        className="z-50"
                    >
                        <div className="p-4 min-w-[200px] bg-white shadow-xl border border-slate-50">
                            <div className="flex items-center gap-2 mb-2">
                                <GuardianShield size={14} className="text-indigo-600" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Verified</span>
                            </div>
                            <h3 className="text-sm font-black text-slate-800 mb-1">{popupInfo.organization_name}</h3>
                            <p className="text-[10px] text-slate-500 font-medium mb-3">{popupInfo.physical_address}</p>
                            <button
                                onClick={() => onSelectOrganization?.(popupInfo)}
                                className="w-full py-2 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest hover:bg-slate-800 transition-colors"
                            >
                                View Profile
                            </button>
                        </div>
                    </Popup>
                )}
            </Map>

            {/* Floating Search Overlay Placeholder */}
            <div className="absolute top-6 left-6 right-6 md:left-8 md:right-auto md:w-96 z-10">
                <div className="glass-card bg-white/90 backdrop-blur-xl p-2 flex items-center gap-3 shadow-lg border border-white/50 rounded-none">
                    <div className="p-3 bg-indigo-50 text-indigo-600">
                        <GuardianShield size={18} />
                    </div>
                    <input
                        type="text"
                        placeholder="Explore the Network..."
                        className="flex-1 bg-transparent text-xs font-bold text-slate-700 outline-none placeholder:text-slate-300"
                    />
                </div>
            </div>
        </div>
    );
};
