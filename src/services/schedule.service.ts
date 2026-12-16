import { cachedGet } from './api';
import { Lesson } from '@/types';

function unwrapList<T>(data: T[] | { results?: T[] }): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

export const scheduleService = {
  async getSchedule(weekday?: number): Promise<Lesson[]> {
    const data = await cachedGet<Lesson[] | { results?: Lesson[] }>(
      '/api/schedule/',
      { params: weekday ? { weekday } : undefined },
      60_000
    );
    return unwrapList(data);
  },

  async getTodaySchedule(): Promise<Lesson[]> {
    const data = await cachedGet<Lesson[] | { results?: Lesson[] }>(
      '/api/schedule/today/',
      undefined,
      60_000
    );
    return unwrapList(data);
  },

  async getNextLesson(): Promise<Lesson | null> {
    const data = await cachedGet<Lesson | null>(
      '/api/schedule/next/',
      undefined,
      60_000
    );
    if (!data || (typeof data === 'object' && !('subject' in data))) {
      return null;
    }
    return data;
  },

  async getWeekSchedule(): Promise<Lesson[]> {
    const data = await cachedGet<Lesson[] | { results?: Lesson[] }>(
      '/api/schedule/week/',
      undefined,
      60_000
    );
    return unwrapList(data);
  },
};
