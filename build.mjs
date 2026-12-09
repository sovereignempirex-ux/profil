import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { load } from 'cheerio';

const site = 'https://vanitasbot.my.id';
const platform = 'https://vanitasx.com';
const source = await readFile('index.html', 'utf8');
const translations = JSON.parse(await readFile('translations.json', 'utf8'));
const copy = {
  en: { title: 'Omar Vanitas — Software Developer and Founder of Vanitas', description: 'Personal portfolio of Omar, an independent software developer and founder of Vanitas. Explore his projects, skills and writing.', path: '/' },
  ar: { title: 'عمر فانيتاس — مطور برمجيات ومؤسس فانيتاس', description: 'الموقع الشخصي لعمر، مطور برمجيات مستقل ومؤسس منصة فانيتاس. اكتشف مشاريعه ومهاراته وكتاباته.', path: '/ar' },
};
const variants = [['en', '/'], ['ar', '/ar'], ['x-default', '/']];
await mkdir('dist/ar', { recursive: true });
for (const file of ['portfolio.css', 'portfolio.js', 'i18n.js', 'profile.json', 'robots.txt', 'site.webmanifest', 'favicon.svg', 'favicon-16.png', 'favicon-32.png', 'icon-512.png', 'apple-touch-icon.png']) {
  await cp(file, 'dist/' + file);
}
const indexNowKey = (await readFile('indexnow-key.txt', 'utf8')).trim();
if (!/^[a-f0-9]{32}$/.test(indexNowKey)) throw new Error('Invalid IndexNow verification key');
await writeFile('dist/' + indexNowKey + '.txt', indexNowKey);
for (const [language, entry] of Object.entries(copy)) {
  const ar = language === 'ar';
  const $ = load(source);
  const url = site + entry.path;
  $('html').attr({ lang: language, dir: ar ? 'rtl' : 'ltr' });
  $('title').text(entry.title);
  for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
    $(selector).attr('content', entry.description);
  }
  for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) $(selector).attr('content', entry.title);
  $('link[rel="canonical"]').attr('href', url);
  $('meta[property="og:url"]').attr('content', url);
  $('head').append('<meta property="og:site_name" content="Omar Vanitas">');
  for (const [lang, path] of variants) $('head').append('<link rel="alternate" hreflang="' + lang + '" href="' + site + path + '">');
  const person = { '@id': site + '/#omar' };
  const website = { '@id': site + '/#website' };
  const organization = { '@id': platform + '/#organization' };
  $('script[type="application/ld+json"]').text(JSON.stringify({
    '@context': 'https://schema.org', '@graph': [
      { ...person, '@type': 'Person', name: 'Omar', alternateName: 'VANITAS', url: site + '/', jobTitle: 'Software Developer',
        sameAs: ['https://github.com/sovereignempirex-ux'], description: entry.description },
      { ...website, '@type': 'WebSite', name: 'Omar Vanitas', url: site + '/', inLanguage: ['en', 'ar'], publisher: person },
      { ...organization, '@type': 'Organization', name: 'Vanitas', url: platform + '/', founder: person },
      { '@id': url + '#profile', '@type': 'ProfilePage', url, name: entry.title, description: entry.description,
        inLanguage: language, isPartOf: website, mainEntity: person },
    ],
  }).replace(/</g, '\\u003c'));
  if (ar) for (const [selector, labels] of Object.entries(translations)) {
    $(selector).each((index, item) => {
      if (labels[index] === undefined) return;
      const element = $(item);
      const children = element.children('i,.status-dot,#liveStamp,#year').toArray();
      element.text((element.find('#year').length ? 'صُمم وبُني بعناية · © ' : labels[index]));
      if (children.length) element.prepend(children);
    });
  }
  $('#menuBtn').attr('aria-label', ar ? 'فتح القائمة' : 'Open navigation');
  $('.hero h1').html(ar ? '<span>عمر</span><span>فانيتاس</span>' : '<span>OMAR</span><span>VANITAS.</span>');
  for (const [selector, fragment] of [['#global-language', ''], ['#language-toggle', '#portfolio-details']]) {
    const href = (ar ? '/' : '/ar') + fragment;
    const label = ar ? 'English' : 'العربية';
    $(selector).replaceWith('<a class="btn btn-ghost" id="' + selector.slice(1) + '" href="' + href + '" hreflang="' + (ar ? 'en' : 'ar') + '">' + label + '</a>');
  }
  $('#work .primary .btn').filter((_, item) => $(item).attr('href') === platform)
    .text(ar ? 'منصة فانيتاس الرسمية' : 'Official Vanitas platform');
  $('head').append('<noscript><style>.reveal{opacity:1;transform:none}</style></noscript>');
  await writeFile(ar ? 'dist/ar/index.html' : 'dist/index.html', $.html());
}
const alternates = variants.map(([lang, path]) => '<xhtml:link rel="alternate" hreflang="' + lang + '" href="' + site + path + '"/>').join('');
await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
  Object.values(copy).map(({ path }) => '<url><loc>' + site + path + '</loc>' + alternates + '</url>').join('') + '</urlset>\n');
