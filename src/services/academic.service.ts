import { apiClient, cachedGet, invalidateApiCache } from './api';
import { Goal, GoalInput, Grade, RatingResponse } from '@/types';

function unwrapList<T>(data: T[] | { results?: T[] }): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

export const academicService = {
  async getGrades(subject?: string | number): Promise<Grade[]> {
    const data = await cachedGet<Grade[] | { results?: Grade[] }>(
      '/api/grades/',
      { params: subject ? { subject } : undefined },
      60_000
    );
    return unwrapList(data);
  },

  async getRating(scope?: 'group' | 'all'): Promise<RatingResponse> {
    return cachedGet<RatingResponse>(
      '/api/rating/',
      { params: scope === 'group' ? { scope: 'group' } : undefined },
      60_000
    );
  },

  async getGoals(): Promise<Goal[]> {
    const data = await cachedGet<Goal[] | { results?: Goal[] }>(
      '/api/goals/',
      undefined,
      60_000
    );
    return unwrapList(data);
  },

  async getGoal(id: number | string): Promise<Goal> {
    return cachedGet<Goal>(`/api/goals/${id}/`, undefined, 60_000);
  },

  async createGoal(payload: GoalInput): Promise<Goal> {
    const { data } = await apiClient.post<Goal>('/api/goals/', payload);
    invalidateApiCache('/api/goals/');
    return data;
  },

  async updateGoal(id: number | string, payload: GoalInput): Promise<Goal> {
    const { data } = await apiClient.put<Goal>(`/api/goals/${id}/`, payload);
    invalidateApiCache('/api/goals/');
    return data;
  },

  async patchGoal(
    id: number | string,
    payload: Partial<GoalInput>
  ): Promise<Goal> {
    const { data } = await apiClient.patch<Goal>(`/api/goals/${id}/`, payload);
    invalidateApiCache('/api/goals/');
    return data;
  },

  async deleteGoal(id: number | string): Promise<void> {
    await apiClient.delete(`/api/goals/${id}/`);
    invalidateApiCache('/api/goals/');
  },
};
