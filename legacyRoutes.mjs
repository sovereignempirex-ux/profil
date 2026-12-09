const origin = 'https://vanitasx.com';
const locales = new Set(['ar', 'en', 'ja', 'fr', 'de', 'es', 'tr']);
const localized = new Set(['docs', 'support', 'islamic']);
const direct = new Set(['languages', 'login', 'register', 'vision']);
const sections = new Map([
  ['status', 'platform/status'], ['announcements', 'platform/announcements'],
  ['downloads', 'integrations/downloads'], ['playground', 'platform/playground'],
  ['ai', 'ai/chat'], ['dark-gpt', 'ai/dark-gpt'],
  ['image-studio', 'ai/image-studio'], ['site-builder', 'ai/site-builder'],
]);

export function legacyDestination(rawUrl) {
  if (!rawUrl.startsWith('/') || rawUrl.startsWith('//') || rawUrl.includes('\\')) return;
  const rawPath = rawUrl.split(/[?#]/, 1)[0];
  if (!/^\/[a-z0-9/-]+$/.test(rawPath)) return;
  const url = new URL(rawUrl, origin);
  url.hash = '';
  const parts = rawPath.replace(/\/+$/, '').slice(1).split('/');
  const prefix = locales.has(parts[0]) ? parts.shift() : undefined;
  const [page, article, ...rest] = parts;
  if (rest.length || (article && page !== 'wiki')) return;
  const query = url.searchParams;
  if (localized.has(page)) {
    const language = query.get('lang') ?? prefix;
    if (language !== undefined && !locales.has(language)) return;
    query.delete('lang');
    if (language && language !== 'ar') query.set('lang', language);
    url.pathname = '/' + page;
  } else if (page === 'wiki') {
    if (article && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article)) return;
    const language = query.get('lg') ?? query.get('lang') ?? (prefix === 'ar' || prefix === 'en' ? prefix : null);
    query.delete('lang');
    if (language) query.set('lg', language);
    else if (!article) query.set('lg', 'ar');
    url.pathname = '/wiki' + (article ? '/' + article : '');
  } else if (sections.has(page)) {
    const language = query.get('lang');
    url.pathname = '/' + (prefix ?? (locales.has(language) ? language : 'ar')) + '/' + sections.get(page);
  } else if (direct.has(page)) {
    url.pathname = '/' + page;
  } else return;
  return url.href;
}

// Wiki slugs and language pairs can be removed after deployment. Confirm the
// actual final response, following only same-origin language redirects.
export async function resolveLegacyDestination(destination, request = fetch) {
  let url = new URL(destination);
  if (!url.pathname.startsWith('/wiki')) return url.href;
  const signal = AbortSignal.timeout(6500);
  for (let hop = 0; hop < 3; hop++) {
    const response = await request(url, { method: 'HEAD', redirect: 'manual', signal });
    if (response.status === 200) return url.href;
    if (response.status === 404 || response.status === 410) return;
    const location = response.headers.get('location');
    if (!location || ![301, 308].includes(response.status)) throw new Error('Legacy destination unavailable');
    const next = new URL(location, url);
    if (next.origin !== origin || next.pathname !== url.pathname || next.href === url.href) throw new Error('Unexpected legacy destination');
    for (const name of new Set(url.searchParams.keys())) {
      if (name !== 'lang' && name !== 'lg' && !next.searchParams.has(name)) {
        for (const item of url.searchParams.getAll(name)) next.searchParams.append(name, item);
      }
    }
    url = next;
  }
  throw new Error('Legacy destination redirect limit');
}
