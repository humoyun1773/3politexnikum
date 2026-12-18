const configuredApiUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

// A Vercel deployment is served over HTTPS. Keep browser requests relative there
// so the configured HTTP backend is reached through Vercel's /api and /media
// rewrites instead of being blocked as mixed content by the browser.
export const API_BASE_URL =
  typeof window !== 'undefined' &&
  window.location.protocol === 'https:' &&
  configuredApiUrl.startsWith('http://')
    ? ''
    : configuredApiUrl;

const proxiedBackendHost = '169.58.215.170';

export type MediaKind =
  | 'image'
  | 'pdf'
  | 'video'
  | 'audio'
  | 'document'
  | 'archive'
  | 'other';

export function getMediaPath(value: unknown): string | null {
  if (typeof value === 'string') return value.trim() || null;
  if (!value || typeof value !== 'object') return null;

  const record = value as Record<string, unknown>;
  for (const key of ['download_url', 'downloadUrl', 'file_url', 'fileUrl', 'url', 'path', 'file']) {
    const nested = getMediaPath(record[key]);
    if (nested) return nested;
  }
  return null;
}

export function resolveMediaUrl(path?: unknown): string | null {
  const trimmed = getMediaPath(path);
  if (!trimmed) return null;
  if (!trimmed) return null;

  if (trimmed.startsWith('blob:') || trimmed.startsWith('data:')) {
    return trimmed;
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.hostname === proxiedBackendHost && parsed.pathname.startsWith('/media')) {
        return `${API_BASE_URL}${parsed.pathname}${parsed.search}`;
      }
      if (
        (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') &&
        parsed.pathname.startsWith('/media')
      ) {
        return `${API_BASE_URL}${parsed.pathname}${parsed.search}`;
      }
    } catch {
      // Keep original URL if URL parsing fails
    }
    return trimmed;
  }

  if (trimmed.startsWith('/')) {
    return `${API_BASE_URL}${trimmed}`;
  }

  return `${API_BASE_URL}/media/${trimmed}`;
}

export function getFileExtension(path?: unknown): string {
  const value = getMediaPath(path);
  if (!value) return '';
  const clean = value.split('?')[0].split('#')[0];
  const lastDot = clean.lastIndexOf('.');
  if (lastDot === -1) return '';
  return clean.slice(lastDot + 1).toLowerCase();
}

export function getFileName(path?: unknown): string {
  const value = getMediaPath(path);
  if (!value) return 'Fayl';
  const clean = value.split('?')[0].split('#')[0];
  const parts = clean.split('/');
  const raw = parts[parts.length - 1] || 'Fayl';
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function getMediaKind(path?: unknown): MediaKind {
  const ext = getFileExtension(path);
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'bmp', 'avif'].includes(ext)) {
    return 'image';
  }
  if (ext === 'pdf') return 'pdf';
  if (['mp4', 'webm', 'mov', 'mkv', 'avi'].includes(ext)) return 'video';
  if (['mp3', 'wav', 'ogg', 'm4a', 'aac'].includes(ext)) return 'audio';
  if (['doc', 'docx', 'epub', 'txt', 'rtf', 'ppt', 'pptx', 'xls', 'xlsx'].includes(ext)) {
    return 'document';
  }
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return 'archive';
  return 'other';
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function getInitials(name?: string | null): string {
  if (!name) return '3P';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export function validateMediaFile(
  file: File,
  accept?: string,
  maxSizeMb = 20
): { valid: boolean; error?: string } {
  const maxBytes = maxSizeMb * 1024 * 1024;
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `Fayl hajmi ${maxSizeMb} MB dan oshmasligi kerak (${formatBytes(file.size)}).`,
    };
  }

  if (accept && accept.trim() !== '*') {
    const tokens = accept
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    const ext = `.${getFileExtension(file.name)}`;
    const mime = file.type.toLowerCase();

    const matches = tokens.some((token) => {
      if (token.endsWith('/*')) {
        const prefix = token.slice(0, -1);
        return mime.startsWith(prefix);
      }
      if (token.startsWith('.')) {
        return ext === token;
      }
      return mime === token;
    });

    if (!matches) {
      return {
        valid: false,
        error: `Ruxsat etilmagan fayl turi (${ext || mime || "noma'lum"}).`,
      };
    }
  }

  return { valid: true };
}

export async function downloadMediaFile(
  url: string,
  filename?: string
): Promise<void> {
  const resolved = resolveMediaUrl(url);
  if (!resolved) return;

  const targetName = filename || getFileName(resolved);

  try {
    const token = localStorage.getItem('politex_access_token');
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await fetch(resolved, { headers });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = targetName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
  } catch {
    // Fallback if cross-origin server forbids fetch blob
    window.open(resolved, '_blank', 'noopener,noreferrer');
  }
}
