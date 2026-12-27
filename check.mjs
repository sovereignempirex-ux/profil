import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { load } from 'cheerio';
import { legacyDestination, resolveLegacyDestination } from './legacyRoutes.mjs';

const base = 'https://vanitasbot.my.id';
for (const language of ['en', 'ar']) {
  const pathname = language === 'ar' ? '/ar' : '/';
  const html = await readFile(language === 'ar' ? 'dist/ar/index.html' : 'dist/index.html', 'utf8');
  const $ = load(html);
  assert.equal($('html').attr('lang'), language);
  assert.equal($('link[rel=canonical]').attr('href'), base + pathname);
  assert.deepEqual($('link[hreflang]').filter((_, el) => $(el).is('link')).map((_, el) => $(el).attr('hreflang')).get(), ['en','ar','x-default']);
  const graph = JSON.parse($('script[type="application/ld+json"]').text())['@graph'];
  assert.equal(graph.find(x => x['@type'] === 'Person')['@id'], base + '/#omar');
  assert.equal(graph.find(x => x['@type'] === 'Organization').founder['@id'], base + '/#omar');
  assert.ok($('#work a[href="https://vanitasx.com"]').length);
  assert.equal($('.profile-portrait').attr('src'),'/omar-portrait.webp');
  assert.equal($('.hero-editorial figure[data-portrait-depth] .profile-portrait').length,1);
  assert.equal($('.profile-portrait').attr('width'),'720');
  assert.equal($('.profile-portrait').attr('height'),'725');
  assert.ok($('.profile-portrait').attr('alt'));
  assert.ok($('a[href="mailto:omar@vanitasx.com"]').length>=3);
  assert.ok(!html.includes('omar@vanitasbot.my.id'));
  assert.equal(graph.find(x=>x['@type']==='Person').email,'mailto:omar@vanitasx.com');
  assert.ok($('.footer-platform[href="https://vanitasx.com/"]').length);
  assert.match($('.copyright').text(),language==='ar'?/جميع الحقوق محفوظة/:/ALL RIGHTS RESERVED/);
  assert.ok(!html.includes('github.com/sovereignempirex-ux/vanitas'));
  assert.equal($('#global-language').attr('href'), language === 'ar' ? '/' : '/ar');
  if (language === 'ar') assert.match($('.hero h1').text(), /عمر/);
}
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
assert.equal((sitemap.match(/<loc>/g) || []).length, 2);
assert.equal(legacyDestination('/ja/docs?tag=one&tag=two'), 'https://vanitasx.com/docs?tag=one&tag=two&lang=ja');
assert.equal(legacyDestination('/wiki?lang=en&utm=x'), 'https://vanitasx.com/wiki?utm=x&lg=en');
assert.equal(legacyDestination('/status'), 'https://vanitasx.com/ar/platform/status');
for (const path of ['/', '/ar', '/profile', '/api/v1/community', '/oauth/authorize', '/webhooks', '//other.example/docs']) {
  assert.equal(legacyDestination(path), undefined);
}
assert.equal(await resolveLegacyDestination('https://vanitasx.com/wiki/fake', async () => new Response(null, { status: 404 })), undefined);
console.log('Portfolio metadata, both languages, sitemap and legacy path boundaries passed.');
