import { legacyDestination, resolveLegacyDestination } from '../legacyRoutes.mjs';

export default async function migrate(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }
  const original = new URL(req.url, 'https://vanitasbot.my.id');
  const identity = original.searchParams.get('__vanitas_path') ?? req.query?.__vanitas_path;
  original.searchParams.delete('__vanitas_path');
  const pathname = typeof identity === 'string' ? '/' + identity : original.pathname;
  const candidate = legacyDestination(pathname + original.search);
  if (!candidate) return res.status(404).end();
  try {
    const target = await resolveLegacyDestination(candidate);
    if (!target) return res.status(404).end();
    res.setHeader('Location', target);
    return res.status(301).end();
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Retry-After', '60');
    return res.status(503).end();
  }
}
