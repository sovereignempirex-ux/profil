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
const icons = {
  bars:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  'arrow-down':'<path d="M12 3v17m-7-7 7 7 7-7"/>',
  'arrow-right':'<path d="M3 12h18m-7-7 7 7-7 7"/>',
  'arrow-up-right-from-square':'<path d="M13 5h6v6m0-6-9 9M19 13v6H5V5h6"/>',
  'paper-plane':'<path d="m22 2-7 20-4-9-9-4 20-7ZM11 13 22 2"/>',
  envelope:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  code:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16"/>',
  brain:'<path d="M12 5a3 3 0 0 0-6 0v2a4 4 0 0 0-2 7 4 4 0 0 0 4 6 4 4 0 0 0 4-3 4 4 0 0 0 4 3 4 4 0 0 0 4-6 4 4 0 0 0-2-7V5a3 3 0 0 0-6 0v12"/>',
  robot:'<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4m-5 5h1m8 0h1M9 16h6"/>',
  server:'<rect x="3" y="3" width="18" height="8" rx="2"/><rect x="3" y="13" width="18" height="8" rx="2"/><path d="M7 7h1m-1 10h1"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  'shield-halved':'<path d="M12 3 3 7v5c0 5 4 8 9 10 5-2 9-5 9-10V7L12 3Zm0 1v17"/>',
  terminal:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 8 4 4-4 4m6 0h4"/>',
  fingerprint:'<path d="M3 12a9 9 0 0 1 18 0M6 16v-4a6 6 0 0 1 12 0v3M9 20v-8a3 3 0 0 1 6 0v5m-3-5v9"/>',
  'mobile-screen-button':'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  link:'<path d="M10 8 13 5a4 4 0 0 1 6 6l-3 3m-2 2-3 3a4 4 0 0 1-6-6l3-3m1 5 6-6"/>',
  'gauge-high':'<path d="M4 19a10 10 0 1 1 16 0H4Zm8-3 5-7"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18m0-18a15 15 0 0 0 0 18"/>',
  github:'<path d="M9 20v-3c-3 1-4-2-5-2m14 5v-3c0-1-.4-2-1.1-2.6 3.9-.5 5.1-2 5.1-5.4 0-1.4-.5-2.6-1.5-3.6.2-1 .1-2-.4-3-1.6 0-3 .8-4.2 1.5a15 15 0 0 0-7.8 0C6.9 3.2 5.5 2.4 4 2.4c-.5 1-.6 2-.4 3C2.5 6.4 2 7.6 2 9c0 3.4 1.2 4.9 5.1 5.4C6.4 15 6 16 6 17v3"/>',
  discord:'<rect x="3" y="5" width="18" height="14" rx="5"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 16c2 1 6 1 8 0"/>',
  whatsapp:'<path d="M20 12a8 8 0 0 1-12 7l-5 2 2-5a8 8 0 1 1 15-4Z"/><path d="M9 8c0 4 3 7 7 7l1-2-3-1-1 1-2-2 1-1-1-3Z"/>'
};
const variants = [['en', '/'], ['ar', '/ar'], ['x-default', '/']];
await mkdir('dist/ar', { recursive: true });
for (const file of ['portfolio.css', 'portfolio.js', 'i18n.js', 'site.js', 'profile.json', 'robots.txt', 'site.webmanifest', 'favicon.svg', 'favicon-16.png', 'favicon-32.png', 'icon-512.png', 'apple-touch-icon.png', 'omar-portrait.webp']) {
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
      { ...person, '@type': 'Person', name: 'Omar', alternateName: 'VANITAS', url: site + '/', email: 'mailto:omar@vanitasx.com', jobTitle: 'Software Developer',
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
  $('i[class*="fa-"]').each((_, el) => {
    const icon = ($(el).attr('class')||'').split(' ').find(x=>x.startsWith('fa-')&&!['fa-solid','fa-regular','fa-brands'].includes(x));
    const name=icon?.slice(3); const markup=icons[name]||icons.link;
    $(el).replaceWith('<svg class="icon icon-'+name+'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+markup+'</svg>');
  });
  if(ar) {
    $('.hero-diagram span').each((i,e)=>$(e).text(['01 · إنشاء','02 · ربط','03 · نشر'][i]));
    $('.portrait-frame img').attr('alt','الصورة الشخصية لعمر');
    $('.portrait-stage').attr('aria-label','الصورة الشخصية لعمر');
    $('.copyright').html('© <span id="year">2026</span> فانيتاس · جميع الحقوق محفوظة');
  }
  $('head').append('<meta name="color-scheme" content="light dark">');
  await writeFile(ar ? 'dist/ar/index.html' : 'dist/index.html', $.html());
}
const alternates = variants.map(([lang, path]) => '<xhtml:link rel="alternate" hreflang="' + lang + '" href="' + site + path + '"/>').join('');
await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
  Object.values(copy).map(({ path }) => '<url><loc>' + site + path + '</loc>' + alternates + '</url>').join('') + '</urlset>\n');
