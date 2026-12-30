// Global middleware: inject server-side SEO into every HTML page and serve
// dynamic sitemap/robots. Static assets pass through untouched.
import { LANG_CODES } from './_lib/i18n-data.js';
import { injectSEO, serveRobots, serveSitemap, serveSitemapPart, originOf, urlFor } from './_lib/seo.js';
import { renderQaPage, renderTopicPage, renderQaHub, renderTopicHub, renderLlmsTxt, renderLlmsFull } from './_lib/geo-pages.js';
import { getQa, getTopic } from './_lib/geo-content.js';

const HTML_TYPE = 'text/html';

function stripLangPrefix(pathname) {
  const m = pathname.match(/^\/([a-z]{2})(?=\/|$)/);
  if (m && LANG_CODES.includes(m[1])) {
    let rest = pathname.slice(m[0].length);
    if (!rest || rest === '/') rest = '/index.html';
    return { lang: m[1], file: rest, localized: true };
  }
  return { lang: 'en', file: pathname === '/' ? '/index.html' : pathname, localized: false };
}

export async function onRequest(context) {
  const { request, next, env } = context;
  const url = new URL(request.url);
  const pathname = decodeURIComponent(url.pathname);

  // Canonical consolidation: .html variants (including localized /{lang}/*.html)
  // 308 to extensionless URLs, preserving ?id= and any other query parameters.
  if (url.pathname.endsWith('.html')) {
    const target = new URL(url.pathname.slice(0, -5) + url.search, request.url);
    return Response.redirect(target.toString(), 308);
  }

  // Dynamic robots.txt
  if (pathname === '/robots.txt') {
    return new Response(serveRobots(request, env), {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
    });
  }
  // Dynamic sitemap index and sub-sitemaps
  if (pathname === '/sitemap.xml') {
    return new Response(serveSitemap(request, env), {
      headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
    });
  }
  const sitemapPart = pathname.match(/^\/sitemap-(static|hospitals|news|specialties|doctors|qa|topics)\.xml$/);
  if (sitemapPart) {
    const xml = serveSitemapPart(request, env, sitemapPart[1]);
    if (xml) {
      return new Response(xml, {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
      });
    }
  }
  // Machine-readable LLM entry points (plain text, never SPA HTML fallback).
  if (pathname === '/llms.txt' || pathname === '/llms-full.txt') {
    const origin = originOf(request, env);
    const body = pathname === '/llms.txt' ? renderLlmsTxt(origin) : renderLlmsFull(origin);
    return new Response(body, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
    });
  }
  // API routes have their own function.
  if (pathname.startsWith('/api/')) return next();

  const { lang, file, localized } = stripLangPrefix(pathname);
  // GEO answer pages are authored in en/zh only; canonicalize other language
  // prefixes to the English page instead of serving thin duplicate variants.
  if ((file === '/qa' || file === '/topic') && lang !== 'en' && lang !== 'zh') {
    const target = new URL(urlFor(originOf(request, env), 'en', file.slice(1), url.search), request.url);
    return Response.redirect(target.toString(), 308);
  }
  // GEO answer pages are server-rendered in full (no static shell needed).
  if (file === '/qa' || file === '/topic') {
    const id = url.searchParams.get('id') || '';
    const html = !id
      ? (file === '/qa' ? renderQaHub(lang, request, env) : renderTopicHub(lang, request, env))
      : (file === '/qa'
        ? (getQa(id) ? renderQaPage(getQa(id), lang, request, env) : null)
        : (getTopic(id) ? renderTopicPage(getTopic(id), lang, request, env) : null));
    if (html) {
      return new Response(html, {
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate' }
      });
    }
  }
  const ext = (file.split('.').pop() || '').toLowerCase();
  const isHtmlPath = ext === 'html' || file === '/' || !ext || !pathname.includes('.');
  if (!isHtmlPath) return next();

  let resp;
  if (localized && env.ASSETS && typeof env.ASSETS.fetch === 'function') {
    // Fetch the canonical root HTML asset directly, ignoring the /{lang}/ prefix.
    // Cloudflare Pages issues a 308 for "*.html" URLs (e.g. /process.html ->
    // /process); a 308 is not resp.ok, which used to fall through to next() and
    // return the SPA fallback (homepage) for every localized sub-page. Use the
    // extensionless canonical path so ASSETS returns the real page with 200.
    let assetPath = file;
    if (assetPath === '/index.html') assetPath = '/';
    else if (/\/[^/]+\.html$/.test(assetPath)) assetPath = assetPath.replace(/\.html$/, '');
    const assetUrl = new URL(assetPath, request.url);
    resp = await env.ASSETS.fetch(new Request(assetUrl.toString(), request));
    if (!resp || !resp.ok) resp = await next();
  } else {
    resp = await next();
  }

  if (!resp || !resp.ok) return resp || next();
  const contentType = resp.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes(HTML_TYPE)) return resp;

  const html = await resp.text();
  let page = file.split('/').pop() || 'index.html';
  // Cloudflare Pages strips the .html extension from URLs (e.g. /hospitals.html
  // -> /hospitals). Restore it so SEO page lookups match the canonical keys.
  if (page !== 'index.html' && !page.includes('.')) page += '.html';
  const query = Object.fromEntries(url.searchParams.entries());
  const injected = injectSEO(html, lang, page, request, env, query);

  const headers = new Headers(resp.headers);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.delete('content-length');
  return new Response(injected, { status: resp.status, headers });
}
