// Server-side SEO injection for Cloudflare Pages Functions.
// Ported 1:1 from server.js so Google sees complete meta/hreflang/structured data.
import { I18N, LANGS } from './i18n-data.js';
import { readJSON } from './data.js';

export const SEO_PAGES = {
  'index.html': 'hero.title', 'hospitals.html': 'hospitals.title',
  'departments.html': 'departments.title', 'doctors.html': 'doctors.title',
  'guide.html': 'guide.title', 'about.html': 'about.title',
  'process.html': 'nav.process',
  'news.html': 'nav.news', 'rankings.html': 'nav.rankings', 'specialty-rankings.html': 'nav.specialtyRankings', 'prices.html': 'prices.title', 'search.html': 'nav.search',
  'ai-chat.html': 'chat.title', 'hospital-detail.html': 'detail.about', 'news-detail.html': 'nav.news',
  'specialty-detail.html': 'nav.specialtyRankings'
};
export const SEO_DESC = {
  'index.html': 'hero.sub', 'hospitals.html': 'hospitals.sub',
  'departments.html': 'departments.sub', 'doctors.html': 'doctors.sub',
  'guide.html': 'guide.sub', 'about.html': 'footer.desc',
  'process.html': 'seo.process.desc',
  'news.html': 'seo.news.desc', 'rankings.html': 'seo.rankings.desc', 'specialty-rankings.html': 'seo.specialtyRankings.desc', 'prices.html': 'seo.prices.desc', 'search.html': 'seo.search.desc',
  'ai-chat.html': 'chat.hello', 'hospital-detail.html': 'footer.desc', 'news-detail.html': 'seo.news.desc',
  'specialty-detail.html': 'seo.specialtyRankings.desc'
};

function tr(lang, key) {
  return (I18N[lang] && I18N[lang][key]) || (I18N.en && I18N.en[key]) || '';
}
function escAttr(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function originOf(request, env) {
  const configured = env.SITE_ORIGIN;
  if (configured) return configured.replace(/\/$/, '');
  const url = new URL(request.url);
  const host = request.headers.get('x-forwarded-host') || url.host;
  const proto = request.headers.get('x-forwarded-proto') || url.protocol.replace(':', '');
  return proto + '://' + host;
}
function buildAlternateTags(origin, page) {
  const enPath = page === 'index.html' ? '/' : '/' + page;
  const tags = LANGS.map(l => {
    const href = l.code === 'en' ? origin + enPath : origin + '/' + l.code + (page === 'index.html' ? '/' : '/' + page);
    return `<link rel="alternate" hreflang="${l.hreflang}" href="${href}">`;
  }).join('\n    ');
  return tags + `\n    <link rel="alternate" hreflang="x-default" href="${origin + enPath}">`;
}

export function injectSEO(html, lang, page, request, env, query = {}) {
  const origin = originOf(request, env);
  const info = LANGS.filter(l => l.code === lang)[0] || LANGS[0] || { hreflang: 'en', locale: 'en_US', dir: 'ltr' };
  let pageName = tr(lang, SEO_PAGES[page] || 'nav.home');
  let description = tr(lang, SEO_DESC[page] || 'footer.desc').replace(/<[^>]+>/g, '').slice(0, 180);

  if (page === 'news-detail.html' && query.id) {
    const article = readJSON('news').filter(n => n.id === query.id)[0];
    if (article) {
      pageName = (lang === 'zh' ? (article.title || article.titleEn) : (article.titleEn || article.title)) || pageName;
      description = ((lang === 'zh' ? (article.summary || article.summaryEn) : (article.summaryEn || article.summary)) || description).replace(/<[^>]+>/g, '').slice(0, 180);
    }
  }
  if (page === 'specialty-detail.html' && query.id) {
    const sp = readJSON('specialty-rankings').filter(s => s.id === query.id)[0];
    if (sp) {
      pageName = lang === 'zh' ? (sp.name + '排名') : ((sp.nameEn || sp.name) + ' Ranking');
      description = (lang === 'zh' ? (sp.intro || sp.name) : (sp.introEn || sp.nameEn || sp.name)).replace(/<[^>]+>/g, '').slice(0, 180);
    }
  }

  let keywords = tr(lang, 'seo.keywords') || 'China hospitals, international patients, medical treatment in China, hospital rankings';
  const qs = ((page === 'news-detail.html' || page === 'specialty-detail.html') && query.id) ? ('?id=' + encodeURIComponent(query.id)) : '';
  if (page === 'news-detail.html' && query.id) {
    const a = readJSON('news').filter(n => n.id === query.id)[0];
    if (a && Array.isArray(a.tags) && a.tags.length) keywords = a.tags.join(', ') + ', ' + keywords;
  }
  if (page === 'specialty-detail.html' && query.id) {
    const sp = readJSON('specialty-rankings').filter(s => s.id === query.id)[0];
    if (sp) {
      const names = (sp.hospitals || []).slice(0, 5).map(h => lang === 'zh' ? h.name : (h.nameEn || h.name));
      keywords = [(lang === 'zh' ? sp.name : (sp.nameEn || sp.name)), '医院排名', ...names].join(', ') + ', ' + keywords;
    }
  }
  const canonical = lang === 'en'
    ? origin + (page === 'index.html' ? '/' : '/' + page) + qs
    : origin + '/' + lang + (page === 'index.html' ? '/' : '/' + page) + qs;
  const alternates = buildAlternateTags(origin, page);

  const gscMeta = env.GSC_VERIFICATION ? `<meta name="google-site-verification" content="${escAttr(env.GSC_VERIFICATION)}">` : '';
  const gtmId = env.GTM_ID || '';
  const gtmScript = gtmId ? `<script async src="https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());</script>` : '';
  const gaId = env.GA_MEASUREMENT_ID || '';
  const gaScript = (!gtmId && gaId) ? `<script async src="https://www.googletagmanager.com/gtag.js?id=${encodeURIComponent(gaId)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(gaId)});</script>` : '';
  const orgId = origin + '/#organization';
  const webId = origin + '/#website';
  const orgBr = env.ORG_BR || '';
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalOrganization', '@id': orgId,
        name: 'China International Hospital Alliance',
        alternateName: ['China International Hospital Alliance', '中国国际医院联盟', 'hospitalchina.org'],
        url: origin + '/', logo: origin + '/assets/logo.svg', image: origin + '/assets/hospital-alliance-logo.png',
        description: 'An international medical alliance connecting China\'s top hospitals and experts to provide overseas patients with comprehensive, caring, cost-effective one-stop healthcare services.',
        email: 'timirry@foxmail.com', address: { '@type': 'PostalAddress', addressCountry: 'CN' },
        areaServed: { '@type': 'Place', name: 'Worldwide' }, sameAs: ['https://wa.me/timirry'],
        ...(orgBr ? { identifier: { '@type': 'PropertyValue', name: 'Business Registration Number', value: orgBr } } : {})
      },
      { '@type': 'WebSite', '@id': webId, url: origin + '/', name: 'China International Hospital Alliance', inLanguage: 'en', publisher: { '@id': orgId } }
    ]
  };
  const seoHead = `
    <meta name="robots" content="index, follow, max-image-preview:large">
    <meta name="theme-color" content="#0b4a8f">
    ${gscMeta}
    <meta name="description" content="${escAttr(description)}">
    <meta name="keywords" content="${escAttr(keywords)}">
    <meta property="og:locale" content="${info.locale}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="China International Hospital Alliance">
    <meta property="og:title" content="${escAttr(pageName + ' | hospitalchina.org')}">
    <meta property="og:description" content="${escAttr(description)}">
    <meta property="og:url" content="${escAttr(canonical)}">
    <meta property="og:image" content="${origin}/assets/hospital-alliance-logo.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escAttr(pageName + ' | hospitalchina.org')}">
    <meta name="twitter:description" content="${escAttr(description)}">
    <meta name="twitter:image" content="${origin}/assets/hospital-alliance-logo.png">
    <link rel="canonical" href="${escAttr(canonical)}">
    ${alternates}
    ${gtmScript}
    ${gaScript}
    <script type="application/ld+json">${JSON.stringify(structuredData)}</script>`;

  let out = html
    .replace(/<html[^>]*>/i, `<html lang="${info.hreflang}" dir="${info.dir}">`)
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escAttr(pageName)} | hospitalchina.org</title>`);
  out = out.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, '');
  out = out.replace(/<\/head>/i, seoHead + '\n</head>');
  const i18nTag = '<script src="js/i18n.js"></script>';
  out = out.replace(i18nTag, i18nTag + '<script src="js/i18n-asia.js"></script><script src="js/i18n-west.js"></script>');
  // Static assets must be root-absolute: localized pages live under /{lang}/,
  // so a relative "js/i18n.js" would resolve to /{lang}/js/i18n.js (an HTML
  // fallback), breaking CSS and all client-side translations. Navigation links
  // (e.g. "hospitals.html") stay relative on purpose to preserve the language prefix.
  out = out.replace(/(src|href)="(css|js|assets)\//g, '$1="/$2/');
  return out;
}

export function serveRobots(request, env) {
  const origin = originOf(request, env);
  return [
    'User-agent: *', 'Allow: /', 'Disallow: /admin.html', 'Disallow: /api/',
    `Sitemap: ${origin}/sitemap.xml`, ''
  ].join('\n');
}

export function serveSitemap(request, env) {
  const origin = originOf(request, env);
  const today = new Date().toISOString().slice(0, 10);
  const pages = ['index.html', 'hospitals.html', 'departments.html', 'doctors.html', 'rankings.html', 'specialty-rankings.html', 'prices.html', 'process.html', 'news.html', 'search.html', 'guide.html', 'about.html', 'ai-chat.html'];
  let out = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';
  for (const page of pages) {
    for (const l of LANGS) {
      const href = l.code === 'en' ? origin + (page === 'index.html' ? '/' : '/' + page) : origin + '/' + l.code + (page === 'index.html' ? '/' : '/' + page);
      out += `  <url><loc>${href}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>${page === 'index.html' ? '1.0' : '0.8'}</priority>`;
      for (const alt of LANGS) {
        const ahref = alt.code === 'en' ? origin + (page === 'index.html' ? '/' : '/' + page) : origin + '/' + alt.code + (page === 'index.html' ? '/' : '/' + page);
        out += `<xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${ahref}"/>`;
      }
      out += '</url>\n';
    }
  }
  const news = readJSON('news').filter(n => n.status === 'published');
  for (const n of news) {
    const enUrl = origin + '/news-detail.html?id=' + encodeURIComponent(n.id);
    const zhUrl = origin + '/zh/news-detail.html?id=' + encodeURIComponent(n.id);
    const mod = (n.date || '').match(/^\d{4}-\d{2}/) ? n.date + '-01' : today;
    out += `  <url><loc>${enUrl}</loc><lastmod>${mod}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority><xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/><xhtml:link rel="alternate" hreflang="zh-CN" href="${zhUrl}"/></url>\n`;
  }
  const specs = readJSON('specialty-rankings').filter(s => s.status === 'published');
  for (const s of specs) {
    const enUrl = origin + '/specialty-detail.html?id=' + encodeURIComponent(s.id);
    const zhUrl = origin + '/zh/specialty-detail.html?id=' + encodeURIComponent(s.id);
    out += `  <url><loc>${enUrl}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority><xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/><xhtml:link rel="alternate" hreflang="zh-CN" href="${zhUrl}"/></url>\n`;
  }
  out += '</urlset>\n';
  return out;
}
