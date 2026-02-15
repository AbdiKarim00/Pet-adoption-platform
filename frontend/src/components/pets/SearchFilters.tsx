'use client';

import { useState, useEffect } from 'react';
import { SearchFilters as SearchFiltersType, Species, Size, County, SubCounty } from '@/types';
import { regionService } from '@/lib/regions';
import { logger } from '@/lib/logger';

interface SearchFiltersProps {
  filters: SearchFiltersType;
  onFilterChange: (filters: SearchFiltersType) => void;
  onReset: () => void;
}

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  filters,
  onFilterChange,
  onReset,
}) => {
  const [counties, setCounties] = useState<County[]>([]);
  const [subCounties, setSubCounties] = useState<SubCounty[]>([]);

  useEffect(() => {
    const fetchCounties = async () => {
      try {
        const data = await regionService.getCounties();
        setCounties(data);
      } catch (error) {
        logger.error('Failed to fetch counties', error as Error);
      }
    };
    fetchCounties();
  }, []);

  useEffect(() => {
    const fetchSubCounties = async () => {
      if (filters.county_id) {
        try {
          const data = await regionService.getSubCounties(filters.county_id);
          setSubCounties(data);
        } catch (error) {
          logger.error('Failed to fetch sub-counties', error as Error, { countyId: filters.county_id });
          setSubCounties([]);
        }
      } else {
        setSubCounties([]);
      }
    };
    fetchSubCounties();
  }, [filters.county_id]);

  const handleChange = (key: keyof SearchFiltersType, value: string | number | undefined) => {
    onFilterChange({
      ...filters,
      [key]: value === '' ? undefined : value,
    });
  };

  const handleCountyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value ? parseInt(e.target.value, 10) : undefined;
    // When county changes, reset sub-county
    onFilterChange({
      ...filters,
      county_id: val,
      sub_county_id: undefined
    });
  };

  return (
    <div className="glass-card shadow-sm border border-slate-200">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-bold text-slate-800">Filter Results</h3>
        <button
          onClick={onReset}
          className="text-xs font-bold text-blue-600 hover:text-blue-700 uppercase tracking-wider"
        >
          Reset
        </button>
      </div>

      <div className="p-6 space-y-6">
        {/* Species Filter */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Species</label>
          <select
            className="select-premium py-3 text-sm"
            value={filters.species || ''}
            onChange={(e) => handleChange('species', e.target.value as Species)}
          >
            <option value="">All Species</option>
            <option value="dog">Dog</option>
            <option value="cat">Cat</option>
          </select>
        </div>

        {/* Regional Filter - County */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">County</label>
          <select
            className="select-premium py-3 text-sm"
            value={filters.county_id || ''}
            onChange={handleCountyChange}
          >
            <option value="">Select County</option>
            {counties.map((county) => (
              <option key={county.id} value={county.id}>
                {county.name}
              </option>
            ))}
          </select>
        </div>

        {/* Regional Filter - Sub-County */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Sub-County</label>
          <select
            className="select-premium py-3 text-sm"
            value={filters.sub_county_id || ''}
            disabled={!filters.county_id}
            onChange={(e) => handleChange('sub_county_id', e.target.value ? parseInt(e.target.value, 10) : undefined)}
          >
            <option value="">All Areas</option>
            {subCounties.map((sc) => (
              <option key={sc.id} value={sc.id}>
                {sc.name}
              </option>
            ))}
          </select>
        </div>

        {/* Size Filter */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Size</label>
          <select
            className="select-premium py-3 text-sm"
            value={filters.size || ''}
            onChange={(e) => handleChange('size', e.target.value as Size)}
          >
            <option value="">All Sizes</option>
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </div>

        {/* Age Range Filter */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Age (Years)</label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              className="input-premium py-3 text-sm"
              placeholder="Min"
              min="0"
              value={filters.age_min || ''}
              onChange={(e) => handleChange('age_min', e.target.value ? parseInt(e.target.value) : undefined)}
            />
            <input
              type="number"
              className="input-premium py-3 text-sm"
              placeholder="Max"
              min="0"
              value={filters.age_max || ''}
              onChange={(e) => handleChange('age_max', e.target.value ? parseInt(e.target.value) : undefined)}
            />
          </div>
        </div>

        {/* Breed Filter */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Breed</label>
          <input
            type="text"
            className="input-premium py-3 text-sm"
            placeholder="e.g., Labrador"
            value={filters.breed || ''}
            onChange={(e) => handleChange('breed', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};
