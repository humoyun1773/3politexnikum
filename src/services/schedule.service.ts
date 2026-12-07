import { apiClient } from './api';
import { Lesson } from '@/types';

function unwrapList<T>(data: T[] | { results?: T[] }): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

export const scheduleService = {
  async getSchedule(weekday?: number): Promise<Lesson[]> {
    const { data } = await apiClient.get<Lesson[] | { results?: Lesson[] }>(
      '/api/schedule/',
      {
        params: weekday ? { weekday } : undefined,
      }
    );
    return unwrapList(data);
  },

  async getTodaySchedule(): Promise<Lesson[]> {
    const { data } = await apiClient.get<Lesson[] | { results?: Lesson[] }>(
      '/api/schedule/today/'
    );
    return unwrapList(data);
  },

  async getNextLesson(): Promise<Lesson | null> {
    const { data } = await apiClient.get<Lesson | null>('/api/schedule/next/');
    if (!data || (typeof data === 'object' && !('subject' in data))) {
      return null;
    }
    return data;
  },

  async getWeekSchedule(): Promise<Lesson[]> {
    const { data } = await apiClient.get<Lesson[] | { results?: Lesson[] }>(
      '/api/schedule/week/'
    );
    return unwrapList(data);
  },
};
