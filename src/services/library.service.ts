import { cachedGet } from './api';
import { Book } from '@/types';
import { getMediaPath } from '@/utils/media';

type RawBook = Record<string, unknown>;

function mapBook(raw: RawBook): Book {
  return {
    id: Number(raw.id ?? 0),
    title: String(raw.title ?? raw.name ?? 'Kitob'),
    author: typeof raw.author === 'string' ? raw.author : String(raw.author_name ?? ''),
    file: getMediaPath(raw.file ?? raw.file_url ?? raw.download_url ?? raw.url) ?? '',
  };
}

function unwrapList<T>(data: T[] | { results?: T[] }): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

export const libraryService = {
  async getBooks(query?: string): Promise<Book[]> {
    const data = await cachedGet<RawBook[] | { results?: RawBook[] }>(
      '/api/books/',
      { params: query?.trim() ? { q: query.trim() } : undefined },
      60_000
    );
    return unwrapList(data).map(mapBook);
  },
};
