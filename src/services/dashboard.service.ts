import { cachedGet } from './api';
import { SearchResponse, StudentDashboardResponse } from '@/types';

export const dashboardService = {
  async getDashboard(): Promise<StudentDashboardResponse> {
    return cachedGet<StudentDashboardResponse>('/api/dashboard/', undefined, 60_000);
  },

  async search(query: string): Promise<SearchResponse> {
    return cachedGet<SearchResponse>(
      '/api/search/',
      { params: { q: query } },
      30_000
    );
  },
};
