import { apiClient } from './api';
import { Assignment, Submission, SubmissionInput } from '@/types';

function unwrapList<T>(data: T[] | { results?: T[] }): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

export const assignmentsService = {
  async getAssignments(): Promise<Assignment[]> {
    const { data } = await apiClient.get<Assignment[] | { results?: Assignment[] }>(
      '/api/assignments/'
    );
    return unwrapList(data);
  },

  async getAssignment(id: number | string): Promise<Assignment> {
    const { data } = await apiClient.get<Assignment>(`/api/assignments/${id}/`);
    return data;
  },

  async submitAssignment(
    id: number | string,
    payload: SubmissionInput
  ): Promise<Submission> {
    if (payload.file instanceof File) {
      const formData = new FormData();
      formData.append('file', payload.file);
      if (payload.comment?.trim()) {
        formData.append('comment', payload.comment.trim());
      }
      const { data } = await apiClient.post<Submission>(
        `/api/assignments/${id}/submit/`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      );
      return data;
    }

    const { data } = await apiClient.post<Submission>(
      `/api/assignments/${id}/submit/`,
      { comment: payload.comment?.trim() || '' }
    );
    return data;
  },
};
