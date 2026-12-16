import { cachedGet } from './api';
import { Book } from '@/types';

function unwrapList<T>(data: T[] | { results?: T[] }): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

export const libraryService = {
  async getBooks(query?: string): Promise<Book[]> {
    const data = await cachedGet<Book[] | { results?: Book[] }>(
      '/api/books/',
      { params: query?.trim() ? { q: query.trim() } : undefined },
      60_000
    );
    return unwrapList(data);
  },
};
