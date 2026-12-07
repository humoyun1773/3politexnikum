import { apiClient } from './api';
import { OpenApiSummary } from '@/types';

interface RawOpenApi {
  info?: { title?: string; version?: string };
  paths?: Record<
    string,
    Record<string, { summary?: string; tags?: string[]; operationId?: string }>
  >;
  components?: { schemas?: Record<string, unknown> };
}

export const adminService = {
  async getApiSchemaSummary(): Promise<OpenApiSummary> {
    const { data } = await apiClient.get<RawOpenApi>('/api/schema/', {
      params: { format: 'json' },
    });

    const paths: OpenApiSummary['paths'] = [];
    const tagSet = new Set<string>();

    for (const [pathKey, methods] of Object.entries(data.paths || {})) {
      for (const [method, op] of Object.entries(methods)) {
        const tag = op.tags?.[0] || 'Umumiy';
        tagSet.add(tag);
        paths.push({
          method: method.toUpperCase(),
          path: pathKey,
          summary: op.summary || op.operationId || pathKey,
          tag,
        });
      }
    }

    return {
      title: data.info?.title || '3-Politexnikum Student Hub API',
      version: data.info?.version || '1.0.0',
      endpointCount: paths.length,
      schemaCount: Object.keys(data.components?.schemas || {}).length,
      tags: Array.from(tagSet),
      paths,
    };
  },
};
