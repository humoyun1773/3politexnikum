import { apiClient } from './api';
import { SearchResponse, StudentDashboardResponse } from '@/types';

export const dashboardService = {
  async getDashboard(): Promise<StudentDashboardResponse> {
    const { data } = await apiClient.get<StudentDashboardResponse>('/api/dashboard/');
    return data;
  },

  async search(query: string): Promise<SearchResponse> {
    const { data } = await apiClient.get<SearchResponse>('/api/search/', {
      params: { q: query },
    });
    return data;
  },
};
