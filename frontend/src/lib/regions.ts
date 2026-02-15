import { apiClient } from './api';
import { County, SubCounty } from '@/types';

export const regionService = {
    /**
     * Get all counties
     */
    getCounties: async (): Promise<County[]> => {
        const response = await apiClient.get<{ counties: County[] }>('/api/regions/counties');
        return response.data.counties;
    },

    /**
     * Get sub-counties for a specific county
     */
    getSubCounties: async (countyId: number): Promise<SubCounty[]> => {
        const response = await apiClient.get<{ sub_counties: SubCounty[] }>(`/api/regions/counties/${countyId}/sub-counties`);
        return response.data.sub_counties;
    }
};
