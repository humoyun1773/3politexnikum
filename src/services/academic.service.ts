import { apiClient } from './api';
import { Goal, GoalInput, Grade, RatingResponse } from '@/types';

function unwrapList<T>(data: T[] | { results?: T[] }): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

export const academicService = {
  async getGrades(subject?: string | number): Promise<Grade[]> {
    const { data } = await apiClient.get<Grade[] | { results?: Grade[] }>(
      '/api/grades/',
      {
        params: subject ? { subject } : undefined,
      }
    );
    return unwrapList(data);
  },

  async getRating(scope?: 'group' | 'all'): Promise<RatingResponse> {
    const { data } = await apiClient.get<RatingResponse>('/api/rating/', {
      params: scope === 'group' ? { scope: 'group' } : undefined,
    });
    return data;
  },

  async getGoals(): Promise<Goal[]> {
    const { data } = await apiClient.get<Goal[] | { results?: Goal[] }>(
      '/api/goals/'
    );
    return unwrapList(data);
  },

  async getGoal(id: number | string): Promise<Goal> {
    const { data } = await apiClient.get<Goal>(`/api/goals/${id}/`);
    return data;
  },

  async createGoal(payload: GoalInput): Promise<Goal> {
    const { data } = await apiClient.post<Goal>('/api/goals/', payload);
    return data;
  },

  async updateGoal(id: number | string, payload: GoalInput): Promise<Goal> {
    const { data } = await apiClient.put<Goal>(`/api/goals/${id}/`, payload);
    return data;
  },

  async patchGoal(
    id: number | string,
    payload: Partial<GoalInput>
  ): Promise<Goal> {
    const { data } = await apiClient.patch<Goal>(`/api/goals/${id}/`, payload);
    return data;
  },

  async deleteGoal(id: number | string): Promise<void> {
    await apiClient.delete(`/api/goals/${id}/`);
  },
};
