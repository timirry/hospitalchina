// Server-side SEO injection for Cloudflare Pages Functions.
// Canonical URLs are extensionless (no .html); ?id= is always preserved on detail pages.
import { I18N, LANGS } from './i18n-data.js';
import { readJSON } from './data.js';
import { specialtyMeta, newsMeta } from './longtail.js';
import { QA_CURATION, TOPIC_DEFS, VERIFIED_AT, isMvpNews } from './geo-content.js';
import {
  esc, resolveEntity, detailTitle, detailDescription, detailKeywords,
  prerenderHome, prerenderDetail, prerenderRankings, prerenderPrices, prerenderNews, pageStructuredData, faqStructuredData
} from './ssr-content.js';

export const SEO_PAGES = {
  'index.html': 'hero.title', 'hospitals.html': 'hospitals.title',
  'departments.html': 'departments.title', 'doctors.html': 'doctors.title',
  'guide.html': 'guide.title', 'about.html': 'about.title',
  'process.html': 'nav.process',
  'news.html': 'nav.news', 'rankings.html': 'nav.rankings', 'specialty-rankings.html': 'nav.specialtyRankings', 'prices.html': 'prices.title', 'search.html': 'nav.search',
  'ai-chat.html': 'chat.title', 'hospital-detail.html': 'detail.about', 'news-detail.html': 'nav.news',
  'specialty-detail.html': 'nav.specialtyRankings', 'doctor-detail.html': 'doctors.title'
};
export const SEO_DESC = {
  'index.html': 'hero.sub', 'hospitals.html': 'hospitals.sub',
  'departments.html': 'departments.sub', 'doctors.html': 'doctors.sub',
  'guide.html': 'guide.sub', 'about.html': 'footer.desc',
  'process.html': 'seo.process.desc',
  'news.html': 'seo.news.desc', 'rankings.html': 'seo.rankings.desc', 'specialty-rankings.html': 'seo.specialtyRankings.desc', 'prices.html': 'seo.prices.desc', 'search.html': 'seo.search.desc',
  'ai-chat.html': 'chat.hello', 'hospital-detail.html': 'footer.desc', 'news-detail.html': 'seo.news.desc',
  'specialty-detail.html': 'seo.specialtyRankings.desc', 'doctor-detail.html': 'doctors.sub'
};

const DETAIL_PAGES = new Set(['hospital-detail.html', 'news-detail.html', 'specialty-detail.html', 'doctor-detail.html']);

function tr(lang, key) {
  return (I18N[lang] && I18N[lang][key]) || (I18N.en && I18N.en[key]) || '';
}
function escAttr(s) {
  return esc(s);
}
export function originOf(request, env) {
  const configured = env.SITE_ORIGIN;
  if (configured) return configured.replace(/\/$/, '');
  const url = new URL(request.url);
  const host = request.headers.get('x-forwarded-host') || url.host;
  const proto = request.headers.get('x-forwarded-proto') || url.protocol.replace(':', '');
  return proto + '://' + host;
}

export function urlFor(origin, lang, page, qs = '') {
  const seg = (page === 'index.html' || page === '') ? '' : page.replace(/\.html$/, '');
  const base = lang === 'en'
    ? origin + '/' + seg
    : origin + '/' + lang + (seg ? '/' + seg : '/');
  return base + qs;
}

function detailQs(page, query) {
  return DETAIL_PAGES.has(page) && query && query.id ? '?id=' + encodeURIComponent(query.id) : '';
}

function buildAlternateTags(origin, page, qs) {
  // Detail data is authored in zh/en only — limit hreflang cluster to avoid
  // 12 near-duplicate thin language variants of the same entity.
  const langs = DETAIL_PAGES.has(page) ? LANGS.filter(l => l.code === 'en' || l.code === 'zh') : LANGS;
  const tags = langs.map(l => {
    const href = urlFor(origin, l.code, page, qs);
    return `<link rel="alternate" hreflang="${l.hreflang}" href="${escAttr(href)}">`;
  });
  tags.push(`<link rel="alternate" hreflang="x-default" href="${escAttr(urlFor(origin, 'en', page, qs))}">`);
  return tags.join('\n    ');
}

export function injectSEO(html, lang, page, request, env, query = {}) {
  const origin = originOf(request, env);
  const info = LANGS.filter(l => l.code === lang)[0] || LANGS[0] || { hreflang: 'en', locale: 'en_US', dir: 'ltr' };
  const qs = detailQs(page, query);
  const entity = resolveEntity(page, query);

  let pageName = tr(lang, SEO_PAGES[page] || 'nav.home');
  let description = tr(lang, SEO_DESC[page] || 'footer.desc').replace(/<[^>]+>/g, '').slice(0, 180);
  let keywords = tr(lang, 'seo.keywords') || 'China hospitals, international patients, medical treatment in China, hospital rankings';
  let robots = 'index, follow, max-image-preview:large';

  const dynTitle = detailTitle(page, entity, lang);
  const dynDesc = detailDescription(page, entity, lang);
  const dynKeywords = detailKeywords(page, entity, lang);
  if (dynTitle) pageName = dynTitle;
  if (dynDesc) description = dynDesc;
  if (dynKeywords) keywords = dynKeywords;
  if (page === 'ai-chat.html') {
    pageName = lang === 'zh'
      ? '中国医院与来华就医 AI 助手'
      : 'AI Medical Assistant for China Hospitals & International Patients';
    description = lang === 'zh'
      ? '免费查询 105 家中国医院、503 位达标专家、专科排名、签证、保险与预约流程；内容来自本站可核验知识库，不提供疾病诊断或付费咨询。'
      : 'Ask about 105 Chinese hospitals, 503 verified specialists, visas, insurance and appointment steps. Free, sourced from our curated dataset, no medical diagnosis.';
  }
  if (page === 'hospitals.html') {
    pageName = lang === 'zh' ? '中国医院名录：105 家可核验资料与排名' : '105 Verified Chinese Hospitals for International Patients';
    description = lang === 'zh'
      ? '收录 105 家中国医院的等级、官网、服务语言、国际保险与联系方式，附复旦专科排名，免费且非中介。'
      : 'Explore 105 Chinese hospitals with official websites, Class A Tertiary status, English services and international insurance data — free and independent.';
  }
  if (page === 'doctor-detail.html' && entity && !isIndexableDoctor(entity)) robots = 'noindex, follow';

  const canonical = urlFor(origin, lang, page, qs);
  const alternates = buildAlternateTags(origin, page, qs);

  const gscMeta = env.GSC_VERIFICATION ? `<meta name="google-site-verification" content="${escAttr(env.GSC_VERIFICATION)}">` : '';
  const gtmId = env.GTM_ID || '';
  const gtmScript = gtmId ? `<script async src="https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());</script>` : '';
  const gaId = env.GA_MEASUREMENT_ID || '';
  const gaScript = (!gtmId && gaId) ? `<script async src="https://www.googletagmanager.com/gtag.js?id=${encodeURIComponent(gaId)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(gaId)});</script>` : '';
  const orgId = origin + '/#organization';
  const webId = origin + '/#website';
  const orgBr = env.ORG_BR || '';
  const graph = [
    {
      '@type': 'MedicalOrganization', '@id': orgId,
      name: 'China International Hospital Alliance',
      alternateName: ['China International Hospital Alliance', '中国国际医院联盟', 'hospitalchina.org'],
      url: origin + '/', logo: origin + '/assets/logo.svg', image: origin + '/assets/hospital-alliance-logo.png',
      description: 'An international medical alliance connecting China\'s top hospitals and experts to provide overseas patients with comprehensive, caring, cost-effective one-stop healthcare services.',
      email: 'timirry@foxmail.com', address: { '@type': 'PostalAddress', addressCountry: 'CN' },
      areaServed: { '@type': 'Place', name: 'Worldwide' },
      ...(orgBr ? { identifier: { '@type': 'PropertyValue', name: 'Business Registration Number', value: orgBr } } : {})
    },
    { '@type': 'WebSite', '@id': webId, url: origin + '/', name: 'China International Hospital Alliance', inLanguage: 'en', publisher: { '@id': orgId } }
  ];
  for (const node of pageStructuredData(page, entity, lang, origin, canonical)) graph.push(node);
  if (page === 'index.html' || page === 'guide.html' || page === 'process.html') {
    const faq = faqStructuredData(lang);
    if (faq) graph.push(faq);
  }
  const structuredData = { '@context': 'https://schema.org', '@graph': graph };

  // Chinese detail titles stay compact so mobile SERP snippets are not truncated.
  const titleSuffix = (lang === 'zh' && DETAIL_PAGES.has(page)) ? '' : ' | hospitalchina.org';
  const fullTitle = pageName + titleSuffix;

  const seoHead = `
    <meta name="robots" content="${robots}">
    <meta name="theme-color" content="#0b4a8f">
    ${gscMeta}
    <meta name="description" content="${escAttr(description)}">
    <meta name="keywords" content="${escAttr(keywords)}">
    <meta property="og:locale" content="${info.locale}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="China International Hospital Alliance">
    <meta property="og:title" content="${escAttr(fullTitle)}">
    <meta property="og:description" content="${escAttr(description)}">
    <meta property="og:url" content="${escAttr(canonical)}">
    <meta property="og:image" content="${origin}/assets/hospital-alliance-logo.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escAttr(fullTitle)}">
    <meta name="twitter:description" content="${escAttr(description)}">
    <meta name="twitter:image" content="${origin}/assets/hospital-alliance-logo.png">
    <link rel="canonical" href="${escAttr(canonical)}">
    ${alternates}
    ${gtmScript}
    ${gaScript}
    <script type="application/ld+json">${JSON.stringify(structuredData)}</script>`;

  let out = html
    .replace(/<html[^>]*>/i, `<html lang="${info.hreflang}" dir="${info.dir}">`)
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escAttr(fullTitle)}</title>`);
  out = out.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, '');
  out = out.replace(/<\/head>/i, seoHead + '\n</head>');
  const i18nTag = '<script src="js/i18n.js"></script>';
  out = out.replace(i18nTag, i18nTag + '<script src="js/i18n-asia.js"></script><script src="js/i18n-west.js"></script>');
  // Static assets must be root-absolute: localized pages live under /{lang}/,
  // so a relative "js/i18n.js" would resolve to /{lang}/js/i18n.js (an HTML
  // fallback), breaking CSS and all client-side translations. Navigation links
  // stay relative on purpose to preserve the language prefix.
  out = out.replace(/(src|href)="(css|js|assets)\//g, '$1="/$2/');

  // Pre-render real content in the initial HTML for crawlers.
  if (page === 'index.html') out = prerenderHome(out, lang);
  else if (page === 'rankings.html') out = prerenderRankings(out, lang);
  else if (page === 'prices.html') out = prerenderPrices(out, lang);
  else if (page === 'news.html') out = prerenderNews(out, lang);
  else if (DETAIL_PAGES.has(page)) out = prerenderDetail(out, lang, page, entity);
  return out;
}

export function serveRobots(request, env) {
  const origin = originOf(request, env);
  return [
    'User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /admin.html', 'Disallow: /api/',
    '# Explicitly welcome AI answer / retrieval crawlers',
    'User-agent: OAI-SearchBot',
    'User-agent: ChatGPT-User',
    'User-agent: PerplexityBot',
    'User-agent: Claude-User',
    'Allow: /',
    '# Training crawlers (GPTBot / Google-Extended / ClaudeBot) are not explicitly',
    '# invited; set an explicit policy here if site usage terms require one.',
    `Sitemap: ${origin}/sitemap.xml`, ''
  ].join('\n');
}

function isIndexableDoctor(d) {
  if (!d || d.status !== 'published') return false;
  const sp = String(d.specialty || '').trim();
  const spEn = String(d.specialtyEn || '').trim();
  if (!sp || !spEn || /specialty$/i.test(spEn)) return false;
  return !!(d.bio || d.bioEn || d.specialtyDetail || d.specialtyDetailEn);
}

function validLastmod(value) {
  if (!value || typeof value !== 'string') return '';
  const m = value.match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : '';
}

function xmlUrl(origin, page, lang, qs, lastmod, priority, changefreq, detail) {
  const langs = detail ? LANGS.filter(l => l.code === 'en' || l.code === 'zh') : LANGS;
  const alts = langs.map(l =>
    `<xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${escAttr(urlFor(origin, l.code, page, qs))}"/>`
  ).join('');
  const xdef = `<xhtml:link rel="alternate" hreflang="x-default" href="${escAttr(urlFor(origin, 'en', page, qs))}"/>`;
  const mod = lastmod ? `<lastmod>${lastmod}</lastmod>` : '';
  const freq = changefreq ? `<changefreq>${changefreq}</changefreq>` : '';
  const pri = priority ? `<priority>${priority}</priority>` : '';
  return `  <url><loc>${escAttr(urlFor(origin, lang, page, qs))}</loc>${mod}${freq}${pri}${alts}${xdef}</url>\n`;
}

function wrapUrlset(body) {
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + body + '</urlset>\n';
}

const STATIC_PAGES = ['index.html', 'hospitals.html', 'departments.html', 'doctors.html', 'rankings.html', 'specialty-rankings.html', 'prices.html', 'process.html', 'news.html', 'search.html', 'guide.html', 'about.html', 'ai-chat.html', 'qa.html', 'topic.html'];
const SITEMAP_PARTS = ['static', 'hospitals', 'news', 'specialties', 'doctors', 'qa', 'topics'];

function newsLastmod(value) {
  const s = String(value || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}$/.test(s)) return s + '-01';
  if (/^\d{4}$/.test(s)) return s + '-01-01';
  return '';
}
function dataLastmod() {
  let latest = VERIFIED_AT;
  for (const n of readJSON('news')) {
    const d = newsLastmod(n.date);
    if (d > latest) latest = d;
  }
  return latest;
}

export function serveSitemap(request, env) {
  const origin = originOf(request, env);
  const body = SITEMAP_PARTS.map(p =>
    `  <sitemap><loc>${origin}/sitemap-${p}.xml</loc></sitemap>`
  ).join('\n');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + '\n</sitemapindex>\n';
}

export function serveSitemapPart(request, env, part) {
  const origin = originOf(request, env);
  let body = '';
  const detailLangs = LANGS.filter(x => x.code === 'en' || x.code === 'zh');

  if (part === 'static') {
    const mod = dataLastmod();
    for (const page of STATIC_PAGES) {
      for (const l of LANGS) {
        body += xmlUrl(origin, page, l.code, '', mod, page === 'index.html' ? '1.0' : '0.8', 'weekly', false);
      }
    }
  } else if (part === 'hospitals') {
    for (const h of readJSON('hospitals').filter(x => x.status === 'published')) {
      const qs = '?id=' + encodeURIComponent(h.id);
      const mod = validLastmod(h.updatedAt || h.createdAt) || VERIFIED_AT;
      for (const l of detailLangs) {
        body += xmlUrl(origin, 'hospital-detail', l.code, qs, mod, '0.8', 'monthly', true);
      }
    }
  } else if (part === 'news') {
    for (const n of readJSON('news').filter(x => x.status === 'published')) {
      const qs = '?id=' + encodeURIComponent(n.id);
      const pub = newsLastmod(n.date) || VERIFIED_AT;
      const mod = isMvpNews(n.id) && VERIFIED_AT > pub ? VERIFIED_AT : pub;
      for (const l of detailLangs) {
        body += xmlUrl(origin, 'news-detail', l.code, qs, mod, '0.7', 'monthly', true);
      }
    }
  } else if (part === 'specialties') {
    for (const s of readJSON('specialty-rankings').filter(x => x.status === 'published')) {
      const qs = '?id=' + encodeURIComponent(s.id);
      const mod = String(s.year || '2023') + '-01-01';
      for (const l of detailLangs) {
        body += xmlUrl(origin, 'specialty-detail', l.code, qs, mod, '0.7', 'monthly', true);
      }
    }
  } else if (part === 'doctors') {
    for (const d of readJSON('doctors').filter(isIndexableDoctor)) {
      const qs = '?id=' + encodeURIComponent(d.id);
      const mod = validLastmod(d.updatedAt || d.createdAt) || VERIFIED_AT;
      for (const l of detailLangs) {
        body += xmlUrl(origin, 'doctor-detail', l.code, qs, mod, '0.6', 'monthly', true);
      }
    }
  } else if (part === 'qa') {
    for (const q of QA_CURATION) {
      const qs = '?id=' + encodeURIComponent(q.id);
      for (const l of detailLangs) {
        body += xmlUrl(origin, 'qa', l.code, qs, VERIFIED_AT, '0.8', 'monthly', true);
      }
    }
  } else if (part === 'topics') {
    for (const t of TOPIC_DEFS) {
      const qs = '?id=' + encodeURIComponent(t.id);
      for (const l of detailLangs) {
        body += xmlUrl(origin, 'topic', l.code, qs, t.verifiedAt || VERIFIED_AT, '0.9', 'monthly', true);
      }
    }
  } else {
    return null;
  }
  return wrapUrlset(body);
}
