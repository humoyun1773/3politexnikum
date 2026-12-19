const BACKEND_ORIGIN = 'http://169.58.215.170:8090';

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'content-length',
  'content-encoding',
  'transfer-encoding',
  'host',
]);

function getPathSegments(path: unknown): string[] {
  if (Array.isArray(path)) return path.map(String).filter(Boolean);
  if (typeof path === 'string') return path.split('/').filter(Boolean);
  return [];
}

export default async function handler(req: any, res: any) {
  const segments = getPathSegments(req.query?.path);
  const apiPath = segments.length > 0 ? `/${segments.join('/')}/` : '/';
  const requestUrl = new URL(req.url || '/', 'http://vercel.local');
  const targetUrl = `${BACKEND_ORIGIN}/api${apiPath}${requestUrl.search}`;

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers || {})) {
    if (HOP_BY_HOP_HEADERS.has(key.toLowerCase()) || value == null) continue;
    headers.set(key, Array.isArray(value) ? value.join(', ') : String(value));
  }

  let body: BodyInit | undefined;
  if (req.method && !['GET', 'HEAD'].includes(req.method)) {
    if (typeof req.body === 'string' || req.body instanceof Uint8Array) {
      body = req.body;
    } else if (req.body != null) {
      body = JSON.stringify(req.body);
      if (!headers.has('content-type')) headers.set('content-type', 'application/json');
    }
  }

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
    });

    for (const [key, value] of upstream.headers.entries()) {
      if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase())) res.setHeader(key, value);
    }

    res.status(upstream.status);
    res.send(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error('API proxy error:', error);
    res.status(502).json({ detail: 'Backend serveriga ulanishda xatolik.' });
  }
}
