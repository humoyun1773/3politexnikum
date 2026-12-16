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
    // The backend does not expose /api/schedule/next/. Derive the next lesson
    // from the supported weekly schedule endpoint instead.
    const lessons = await this.getWeekSchedule();
    if (lessons.length === 0) return null;

    const now = new Date();
    const today = now.getDay() || 7;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const toMinutes = (value: string) => {
      const [hours, minutes] = value.split(':').map(Number);
      return (hours || 0) * 60 + (minutes || 0);
    };

    const upcoming = lessons
      .map((lesson) => {
        const dayOffset = (lesson.weekday - today + 7) % 7;
        const time = toMinutes(lesson.start_time);
        const isTodayAndPassed = dayOffset === 0 && time < currentMinutes;
        return { lesson, sortKey: (isTodayAndPassed ? 7 : dayOffset) * 1440 + time };
      })
      .sort((a, b) => a.sortKey - b.sortKey);

    return upcoming[0]?.lesson ?? null;
  },

  async getWeekSchedule(): Promise<Lesson[]> {
    const { data } = await apiClient.get<Lesson[] | { results?: Lesson[] }>(
      '/api/schedule/week/'
    );
    return unwrapList(data);
  },
};
