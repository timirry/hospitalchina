// Server-side HTML pre-rendering for detail pages and homepage/list content.
// Makes real content visible to crawlers in the initial HTML response.
import { readJSON } from './data.js';
import { newsMeta, specialtyMeta } from './longtail.js';
import { newsBody, isMvpNews, VERIFIED_AT } from './geo-content.js';

export function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

export function localField(obj, field, lang) {
  if (!obj) return '';
  return lang === 'zh'
    ? (obj[field] || obj[field + 'En'] || '')
    : (obj[field + 'En'] || obj[field] || '');
}

function typeLabel(type, lang) {
  const map = {
    public: { en: 'Public Tertiary', zh: '公立三甲' },
    international: { en: 'International Hospital', zh: '国际医院' },
    private: { en: 'Private Hospital', zh: '民营医院' }
  };
  return (map[type] || map.public)[lang === 'zh' ? 'zh' : 'en'];
}

function catLabel(c, lang) {
  const map = {
    '政策便利': 'Visa & Policy', '医疗服务': 'Medical Services', '技术实力': 'Technology',
    '费用优势': 'Affordability', '国际患者案例': 'Patient Stories', '行业趋势': 'Industry Trends', '排名榜单': 'Rankings'
  };
  return lang === 'zh' ? (c || '') : (map[c] || c || '');
}

export function truncate(s, n = 180) {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
}

// Resolve detail entity from ?id= so SSR and JSON-LD share one source of truth.
export function resolveEntity(page, query) {
  const id = query && query.id;
  if (!id) return null;
  if (page === 'hospital-detail.html') {
    return readJSON('hospitals').find(h => h.id === id) || null;
  }
  if (page === 'news-detail.html') {
    return readJSON('news').find(n => n.id === id) || null;
  }
  if (page === 'specialty-detail.html') {
    return readJSON('specialty-rankings').find(s => s.id === id) || null;
  }
  if (page === 'doctor-detail.html') {
    return readJSON('doctors').find(d => d.id === id) || null;
  }
  return null;
}

export function detailTitle(page, entity, lang) {
  if (!entity) return null;
  if (page === 'hospital-detail.html') {
    const name = localField(entity, 'name', lang);
    const city = localField(entity, 'city', lang);
    const cityEn = entity.cityEn || '';
    if (entity.id === 'h-003' && lang === 'zh') return '瑞金医院国际部：预约方式、语言服务与保险直付';
    const dupEn = lang !== 'zh' && readJSON('hospitals').filter(h => h.nameEn === entity.nameEn).length > 1;
    const enName = dupEn ? `${name} (${entity.name})` : name;
    return lang === 'zh'
      ? `${name}（${city}）国际部与预约指南`
      : `${enName} (${cityEn}): International Services & Patient Guide`;
  }
  if (page === 'news-detail.html') {
    return localField(entity, 'title', lang);
  }
  if (page === 'specialty-detail.html') {
    return (specialtyMeta(entity, lang).title || '').split(' | ')[0];
  }
  if (page === 'doctor-detail.html') {
    const name = localField(entity, 'name', lang);
    const sp = localField(entity, 'specialty', lang);
    return lang === 'zh' ? `${name} - ${sp} | 中国医生排名` : `${name} - ${sp} | Top Doctor in China`;
  }
  return null;
}

export function detailDescription(page, entity, lang) {
  if (!entity) return null;
  if (page === 'hospital-detail.html') {
    if (entity.id === 'h-003' && lang === 'zh') {
      return truncate(`上海交通大学医学院附属瑞金医院国际医疗部提供独立门诊与住院服务，支持 Aetna、Cigna、Bupa、AXA 直付，可接待英语与法语区患者，并设国际患者办公室协助预约、翻译与费用咨询。官网 ${entity.website || ''}，电话 ${entity.phone || ''}。`, 175);
    }
    const intro = localField(entity, 'intro', lang);
    const intl = localField(entity, 'internationalDetail', lang);
    const ins = (entity.insurance || []).slice(0, 4).join(', ');
    const level = entity.level || '';
    return truncate([intro, intl, level && (lang === 'zh' ? `等级：${level}` : `Level: ${level}`),
      ins && (lang === 'zh' ? `列明国际保险：${ins}` : `Insurers listed: ${ins}`)].filter(Boolean).join(' '), 175);
  }
  if (page === 'news-detail.html') {
    return truncate(newsMeta(entity, lang).description || localField(entity, 'summary', lang), 175);
  }
  if (page === 'specialty-detail.html') {
    return truncate(specialtyMeta(entity, lang).description, 175);
  }
  if (page === 'doctor-detail.html') {
    const name = localField(entity, 'name', lang);
    const sp = localField(entity, 'specialty', lang);
    const hospital = readJSON('hospitals').find(h => h.id === entity.hospitalId);
    const hName = localField(hospital, 'name', lang);
    return truncate(lang === 'zh'
      ? `${name}，${hName} ${sp}专家，${entity.title || ''}。了解专长、出诊信息与国际患者预约方式。`
      : `${name} is a ${entity.titleEn || entity.title || 'specialist'} at ${hName}, specializing in ${sp}. View expertise, hospital affiliation and consultation details.`, 175);
  }
  return null;
}

export function detailKeywords(page, entity, lang) {
  if (!entity) return '';
  if (page === 'news-detail.html') return newsMeta(entity, lang).keywords || '';
  if (page === 'specialty-detail.html') return specialtyMeta(entity, lang).keywords || '';
  if (page === 'hospital-detail.html') {
    const name = localField(entity, 'name', lang);
    const city = localField(entity, 'city', lang);
    return lang === 'zh' ? `${name}, ${city}医院, 国际医疗部, 来华就医` : `${name}, ${city} hospital, international patients, China medical treatment`;
  }
  if (page === 'doctor-detail.html') {
    return `${localField(entity, 'name', lang)}, ${localField(entity, 'specialty', lang)}, China top doctor`;
  }
  return '';
}

function replaceOnce(html, needle, replacement) {
  return html.includes(needle) ? html.replace(needle, replacement) : html;
}

// Contextual internal links from high-impression news/specialty pages to
// hospital and doctor detail pages (the pages that drive consultations).
function relatedLinksHtml(page, entity, lang) {
  if (!['news-detail.html', 'specialty-detail.html', 'hospital-detail.html', 'doctor-detail.html'].includes(page)) return '';
  const hospitals = readJSON('hospitals').filter(h => h.status === 'published');
  const doctors = readJSON('doctors').filter(d => d.status === 'published');
  const ownHospital = page === 'doctor-detail.html' ? hospitals.find(h => h.id === entity.hospitalId) : null;
  const corpus = [
    localField(entity, 'title', lang), localField(entity, 'name', lang),
    localField(entity, 'nameEn', lang), localField(entity, 'summary', lang),
    localField(entity, 'intro', lang), localField(ownHospital, 'name', lang),
    localField(ownHospital, 'nameEn', lang), ...(entity.tags || [])
  ].join(' ').toLowerCase();
  const rankedHospitals = (entity.hospitals || []).map(x => x.hospitalId || x.id).filter(Boolean);
  if (ownHospital) rankedHospitals.push(ownHospital.id);
  const ownHospitalId = page === 'hospital-detail.html' ? entity.id : '';
  const ownDoctorId = page === 'doctor-detail.html' ? entity.id : '';

  const foundH = hospitals.filter(h => h.id !== ownHospitalId).map(h => {
    let score = 0;
    for (const n of [h.name, h.nameEn, h.city, h.cityEn].filter(Boolean)) {
      const s = n.toLowerCase();
      if (s.length >= 2 && corpus.includes(s)) score += 3;
    }
    if (rankedHospitals.includes(h.id)) score += 4;
    if (h.featured) score += 0.5;
    return { h, score };
  }).filter(x => x.score > 1).sort((a, b) => b.score - a.score).slice(0, 3).map(x => x.h);
  for (const h of hospitals.filter(x => x.featured && x.id !== ownHospitalId && !foundH.includes(x))) {
    if (foundH.length >= 3) break;
    foundH.push(h);
  }

  const spTokens = [
    localField(entity, 'name', lang), localField(entity, 'nameEn', lang),
    ...(entity.tags || [])
  ].filter(Boolean).map(s => s.toLowerCase());
  const foundD = doctors.filter(d => d.id !== ownDoctorId).map(d => {
    let score = 0;
    const text = [d.specialty, d.specialtyEn, d.departmentId].filter(Boolean).join(' ').toLowerCase();
    for (const kw of spTokens) if (kw.length >= 2 && text.includes(kw)) score += 3;
    if (foundH.some(h => h.id === d.hospitalId)) score += 2;
    if (rankedHospitals.includes(d.hospitalId)) score += 1;
    return { d, score };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score || (b.d.score || 0) - (a.d.score || 0)).slice(0, 3).map(x => x.d);
  for (const d of doctors.slice().sort((a, b) => (b.score || 0) - (a.score || 0))) {
    if (foundD.length >= 3) break;
    if (d.id !== ownDoctorId && !foundD.includes(d)) foundD.push(d);
  }

  const hLinks = foundH.map(h => `<a href="hospital-detail?id=${esc(h.id)}" class="card" style="display:block"><div class="card-body">
      <span class="tag tag-green">${esc(localField(h, 'city', lang))}</span>
      <h3 style="font-size:15px;line-height:1.5;margin:8px 0 4px;color:var(--primary)">${esc(localField(h, 'name', lang))}</h3>
      <p class="text-muted" style="font-size:12px;margin:0">${esc(truncate(localField(h, 'intro', lang), 70))}</p>
    </div></a>`).join('');
  const dLinks = foundD.map(d => `<a href="doctor-detail?id=${esc(d.id)}" class="card" style="display:block"><div class="card-body">
      <span class="tag tag-outline">${esc(truncate(localField(d, 'specialty', lang), 40))}</span>
      <h3 style="font-size:15px;line-height:1.5;margin:8px 0 4px;color:var(--primary)">${esc(d.name)}</h3>
      <p class="text-muted" style="font-size:12px;margin:0">${esc(localField(hospitals.find(h => h.id === d.hospitalId), 'name', lang))}</p>
    </div></a>`).join('');
  const zh = lang === 'zh';
  return `<section class="section-sm" style="background:#f1f6fc" id="relatedEntities">
    <div class="section">
      <h2 class="section-title">${zh ? '相关医院与专家' : 'Related Hospitals & Specialists'}</h2>
      <div class="grid grid-3" style="margin-bottom:18px">${hLinks}</div>
      <div class="grid grid-3">${dLinks}</div>
    </div>
  </section>\n  `;
}

export function prerenderHome(html, lang) {
  const hospitals = readJSON('hospitals').filter(h => h.status === 'published' && h.featured).slice(0, 6);
  const docs = readJSON('doctors').filter(d => d.status === 'published').sort((a, b) => b.score - a.score).slice(0, 4);
  const faqs = readJSON('faqs').filter(f => f.status === 'published').slice(0, 4);
  const byId = Object.fromEntries(readJSON('hospitals').map(h => [h.id, h]));

  const hCards = hospitals.map(h => {
    const photo = (h.photos && h.photos[0])
      ? `<img src="${esc(h.photos[0])}" alt="${esc(localField(h, 'name', lang))}" style="width:100%;height:100%;object-fit:cover">`
      : esc(h.emoji || '🏥');
    return `<a href="hospital-detail?id=${esc(h.id)}" class="card">
        <div class="card-banner" style="background:linear-gradient(135deg, ${esc(h.color)}, ${esc(h.color)}bb);padding:0">${photo}
          <span class="rank-badge" style="background:${esc(h.color)}">★</span>
        </div>
        <div class="card-body">
          <div class="card-title">${esc(localField(h, 'name', lang))}</div>
          <div class="card-title-en">${esc(h.nameEn || '')}</div>
          <div class="card-meta">
            <span class="tag">${esc(typeLabel(h.type, lang))}</span>
            <span class="tag tag-green">${esc(localField(h, 'city', lang))}</span>
            <span class="tag tag-outline">${esc(h.level || '')}</span>
          </div>
          <p class="card-desc">${esc(truncate(localField(h, 'intro', lang), 150))}</p>
          <div class="card-foot"><span class="rating">★ ${Number(h.rating || 4.8).toFixed(1)}${h.reviewCount ? ' (' + h.reviewCount + ')' : ''}</span><span class="text-muted">${lang === 'zh' ? '查看详情 →' : 'View details →'}</span></div>
        </div>
      </a>`;
  }).join('');

  const dCards = docs.map(d => {
    const photo = d.photo
      ? `<img src="${esc(d.photo)}" alt="${esc(d.name)}" style="width:64px;height:64px;border-radius:50%;object-fit:cover;flex-shrink:0;border:2px solid var(--primary-light)">`
      : `<div class="avatar">${esc(d.name.charAt(0))}</div>`;
    const hospital = byId[d.hospitalId];
    return `<a href="doctor-detail?id=${esc(d.id)}" class="card" style="display:block">
        <div class="doctor-card">
          ${photo}
          <div class="doctor-info">
            <div class="card-title">${esc(d.name)}</div>
            <div class="card-title-en">${esc(d.titleEn || d.title || '')}</div>
            <div class="text-muted" style="font-size:12px;margin-bottom:8px">${esc(localField(hospital, 'name', lang))}</div>
            <div style="font-size:12.5px;color:var(--text)">${esc(localField(d, 'specialty', lang))}</div>
            <div class="card-foot" style="margin-top:10px;padding-top:8px">
              <span class="rating">★ ${Number(d.rating || 0).toFixed(1)}${d.reviewCount ? ' (' + d.reviewCount + ')' : ''}</span>
              <span class="tag tag-warn">${lang === 'zh' ? '综合评分' : 'Score'} ${esc(d.score)}</span>
            </div>
          </div>
        </div>
      </a>`;
  }).join('');

  const faqCards = faqs.map(f => `<div class="panel" style="margin:0">
          <h3 style="font-size:15px;color:var(--primary);margin-bottom:8px">${esc(lang === 'zh' ? f.questionZh : f.question)}</h3>
          <p style="font-size:13px;color:var(--text-muted)">${esc(lang === 'zh' ? f.answerZh : f.answer)}</p>
        </div>`).join('');

  let out = replaceOnce(html,
    '<div class="grid grid-3" id="featuredHospitals"><div class="loading" data-i18n="common.loading">Loading...</div></div>',
    '<div class="grid grid-3" id="featuredHospitals">' + hCards + '</div>');
  out = replaceOnce(out,
    '<div class="grid grid-4" id="topDoctors"><div class="loading" data-i18n="common.loading">Loading...</div></div>',
    '<div class="grid grid-4" id="topDoctors">' + dCards + '</div>');
  out = replaceOnce(out, '<div class="grid grid-2" id="homeFaqs"></div>',
    '<div class="grid grid-2" id="homeFaqs">' + faqCards + '</div>');
  out = out.replace(/(<div class="stat-number" id="statHospitals">)12\+/, '$1105+');
  out = out.replace(/(<div class="stat-number" id="statDoctors">)\d+\+/, '$11155+');
  return out;
}

export function prerenderDetail(html, lang, page, entity) {
  if (!entity) return html;
  let out = html;

  if (page === 'hospital-detail.html') {
    const name = localField(entity, 'name', lang);
    out = replaceOnce(out, '<h1 id="hName"></h1>', `<h1 id="hName">${esc(name)}</h1>`);
    out = replaceOnce(out, '<p class="en" id="hNameEn"></p>', `<p class="en" id="hNameEn">${esc(entity.nameEn || '')}</p>`);
    out = replaceOnce(out, '<span id="crumbName"></span>', `<span id="crumbName">${esc(name)}</span>`);
    out = replaceOnce(out, '<p class="intro-text" id="hIntro"></p>', `<p class="intro-text" id="hIntro">${esc(truncate(localField(entity, 'intro', lang), 900))}</p>`);
    out = replaceOnce(out, '<div class="tags" id="hTags"></div>',
      `<div class="tags" id="hTags"><span class="tag">${esc(typeLabel(entity.type, lang))}</span><span class="tag tag-green">${esc(localField(entity, 'city', lang))}</span><span class="tag tag-outline">${esc(entity.level || '')}</span></div>`);
    out = replaceOnce(out, '<h3 id="intlDetailTitle">International Patient Services</h3>',
      `<h3 id="intlDetailTitle">${esc(lang === 'zh' ? '国际患者服务' : 'International Patient Services')}</h3>`);
    const intl = localField(entity, 'internationalDetail', lang);
    if (intl) out = replaceOnce(out, '<p id="hIntlDetail" class="intro-text"></p>',
      `<p id="hIntlDetail" class="intro-text">${esc(intl)}</p>`);
    const services = (entity.services || []).slice(0, 8).map(s => `<span class="tag tag-outline" style="margin:0 6px 6px 0">${esc(s)}</span>`).join('');
    if (services) out = replaceOnce(out, '<div id="hServices"></div>', `<div id="hServices">${services}</div>`);
    const conv = lang === 'zh'
      ? `<div class="alert alert-success mt-20" id="inPlatformConversion" style="font-size:13px;line-height:1.8">
          <strong>免费咨询与预约协助（本站内完成）</strong><br>
          本站为独立第三方信息平台，非${esc(name)}官方网站；医院官网与电话仅作信息来源核验。提交咨询后由我们在站内跟进，无需跳转其他平台。
          <div style="margin-top:10px"><a href="guide?hospital=${esc(entity.id)}#consult" class="btn btn-primary">免费咨询该医院 →</a></div>
        </div>`
      : `<div class="alert alert-success mt-20" id="inPlatformConversion" style="font-size:13px;line-height:1.8">
          <strong>Free in-platform enquiry &amp; booking assistance</strong><br>
          hospitalchina.org is an independent third-party information platform, not the official website of ${esc(name)}. Official hospital links are shown for source verification only. All enquiries are handled here — no external platform required.
          <div style="margin-top:10px"><a href="guide?hospital=${esc(entity.id)}#consult" class="btn btn-primary">Enquire about this hospital →</a></div>
        </div>`;
    out = out.replace(`<p id="hIntlDetail" class="intro-text">${esc(intl)}</p>`,
      `<p id="hIntlDetail" class="intro-text">${esc(intl)}</p>` + conv);
    out = replaceOnce(out, '<a href="guide#consult" class="btn btn-outline" data-i18n="hero.explore">Request Consultation</a>',
      `<a href="guide?hospital=${esc(entity.id)}#consult" class="btn btn-outline" data-i18n="hero.explore">Request Consultation</a>`);
  } else if (page === 'news-detail.html') {
    const title = localField(entity, 'title', lang);
    const cat = catLabel(entity.category, lang);
    out = replaceOnce(out, '<h1 id="articleTitle" style="font-size:28px;line-height:1.4"></h1>',
      `<h1 id="articleTitle" style="font-size:28px;line-height:1.4">${esc(title)}</h1>`);
    out = replaceOnce(out, '<span id="crumbCat"></span>', `<span id="crumbCat">${esc(cat)}</span>`);
    out = replaceOnce(out, '<p class="en" id="articleMeta" style="margin-top:12px"></p>',
      `<p class="en" id="articleMeta" style="margin-top:12px">${esc([entity.source, entity.date, cat].filter(Boolean).join(' · '))}</p>`);
    const bodyHtml = isMvpNews(entity.id)
      ? `<div class="panel" id="articleBody" style="line-height:1.9">${newsBody(entity, lang).html}</div>`
      : `<div class="panel" id="articleBody"><p style="font-size:15.5px;line-height:2;color:var(--text)">${esc(localField(entity, 'summary', lang))}</p><p style="font-size:14px;line-height:1.9;color:var(--text-muted);margin-top:16px">${esc(lang === 'zh' ? (entity.summaryEn || '') : (entity.summary || ''))}</p></div>`;
    out = replaceOnce(out, '<div class="panel" id="articleBody"></div>', bodyHtml);
  } else if (page === 'specialty-detail.html') {
    const name = localField(entity, 'name', lang);
    out = replaceOnce(out, '<h1 id="specialtyTitle" style="font-size:28px;line-height:1.4"></h1>',
      `<h1 id="specialtyTitle" style="font-size:28px;line-height:1.4">${esc(name)}</h1>`);
    out = replaceOnce(out, '<span id="crumbSpecialty"></span>', `<span id="crumbSpecialty">${esc(name)}</span>`);
    out = replaceOnce(out, '<div class="panel" id="spIntro"></div>',
      `<div class="panel" id="spIntro">${esc(localField(entity, 'intro', lang))}</div>`);
  } else if (page === 'doctor-detail.html') {
    const name = localField(entity, 'name', lang);
    const sp = localField(entity, 'specialty', lang);
    const hospital = readJSON('hospitals').find(h => h.id === entity.hospitalId);
    out = replaceOnce(out, '<h1 id="docName"></h1>', `<h1 id="docName">${esc(name)}</h1>`);
    out = replaceOnce(out, '<span id="crumbDoctor"></span>', `<span id="crumbDoctor">${esc(name)}</span>`);
    out = replaceOnce(out, '<p class="en" id="docTitleEn"></p>', `<p class="en" id="docTitleEn">${esc(localField(entity, 'title', lang))}</p>`);
    out = replaceOnce(out, '<p class="intro-text" id="docBio"></p>',
      `<p class="intro-text" id="docBio">${esc(truncate(localField(entity, 'bio', lang) || (name + ' — ' + sp), 600))}</p>`);
    out = replaceOnce(out, '<p class="intro-text" id="docSpecialty"></p>',
      `<p class="intro-text" id="docSpecialty">${esc(sp)}</p>`);
    out = replaceOnce(out, '<div class="tags" id="docTags"></div>',
      `<div class="tags" id="docTags">${hospital ? `<a href="hospital-detail?id=${encodeURIComponent(hospital.id)}" class="tag tag-green">${esc(localField(hospital, 'name', lang))}</a>` : ''}<span class="tag tag-outline">${esc(sp)}</span><span class="tag tag-warn">Score ${esc(entity.score)}</span></div>`);
  }
  const links = relatedLinksHtml(page, entity, lang);
  if (links) out = replaceOnce(out, '<div id="footerMount"></div>', links + '<div id="footerMount"></div>');
  return out;
}

// Extra @graph nodes for specific detail pages (no self-serving aggregateRating).
export function pageStructuredData(page, entity, lang, origin, canonical) {
  if (!entity) return [];
  const nodes = [];
  const name = localField(entity, 'name', lang);
  const title = detailTitle(page, entity, lang) || name;

  if (page === 'hospital-detail.html') {
    nodes.push({
      '@type': 'Hospital', '@id': canonical + '#hospital',
      name, alternateName: entity.nameEn || undefined,
      url: canonical, description: truncate(localField(entity, 'intro', lang), 300),
      telephone: entity.phone || undefined, email: entity.email || undefined,
      address: {
        '@type': 'PostalAddress',
        streetAddress: localField(entity, 'address', lang) || undefined,
        addressLocality: localField(entity, 'city', lang) || undefined,
        addressCountry: 'CN'
      },
      medicalSpecialty: (entity.specialties || []).slice(0, 10),
      availableLanguage: entity.languages || undefined,
      contactPoint: {
        '@type': 'ContactPoint', contactType: 'international patient information',
        telephone: entity.phone || undefined, email: entity.email || undefined,
        url: entity.website || undefined, availableLanguage: entity.languages || undefined
      }
    });
  } else if (page === 'news-detail.html') {
    const isoDate = (String(entity.date || '').match(/^(\d{4})(?:-(\d{2}))?/) || [])
      .slice(1).filter(Boolean).join('-');
    const published = isoDate ? (isoDate.length === 4 ? isoDate + '-01-01' : isoDate + '-01') : undefined;
    nodes.push({
      '@type': 'Article', '@id': canonical + '#article',
      headline: title.slice(0, 110), description: truncate(localField(entity, 'summary', lang), 300),
      image: [entity.image || origin + '/assets/hospital-alliance-logo.png'],
      datePublished: published, dateModified: published,
      inLanguage: lang === 'zh' ? 'zh-CN' : 'en',
      author: { '@type': 'Organization', name: 'China International Hospital Alliance', url: origin + '/' },
      publisher: { '@id': origin + '/#organization' },
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      articleSection: entity.category || undefined,
      keywords: (entity.tags || []).join(', ') || undefined
    });
  } else if (page === 'doctor-detail.html') {
    const hospital = readJSON('hospitals').find(h => h.id === entity.hospitalId);
    nodes.push({
      '@type': 'Physician', '@id': canonical + '#physician',
      name, url: canonical,
      medicalSpecialty: localField(entity, 'specialty', lang) || undefined,
      jobTitle: localField(entity, 'title', lang) || undefined,
      knowsLanguage: entity.languages || undefined,
      worksFor: hospital ? { '@type': 'Hospital', name: localField(hospital, 'name', lang), url: origin + '/hospital-detail?id=' + encodeURIComponent(hospital.id) } : undefined
    });
  }

  if (['hospital-detail.html', 'news-detail.html', 'doctor-detail.html', 'specialty-detail.html'].includes(page)) {
    const reviewDate = page === 'news-detail.html' && entity.date
      ? (String(entity.date).match(/^\d{4}-\d{2}/) ? String(entity.date).replace(/^(\d{4}-\d{2})$/, '$1-01') : VERIFIED_AT)
      : VERIFIED_AT;
    nodes.push({
      '@type': 'MedicalWebPage', '@id': canonical + '#medicalpage',
      url: canonical, inLanguage: lang === 'zh' ? 'zh-CN' : 'en',
      lastReviewed: VERIFIED_AT,
      dateModified: reviewDate,
      medicalAudience: { '@type': 'PatientAudience', audienceType: 'International patients' },
      ...(entity.sourceUrl ? { citation: entity.sourceUrl } : {})
    });
  }

  const crumbs = page === 'hospital-detail.html'
    ? [['Home', origin + '/'], ['Hospitals', origin + '/hospitals'], [name, canonical]]
    : page === 'news-detail.html'
      ? [['Home', origin + '/'], ['News', origin + '/news'], [title, canonical]]
      : page === 'specialty-detail.html'
        ? [['Home', origin + '/'], ['Specialty Rankings', origin + '/specialty-rankings'], [name, canonical]]
        : [['Home', origin + '/'], ['Doctors', origin + '/doctors'], [name, canonical]];

  nodes.push({
    '@type': 'BreadcrumbList', '@id': canonical + '#breadcrumb',
    itemListElement: crumbs.map(([c, u], i) => ({
      '@type': 'ListItem', position: i + 1, name: c, item: u
    }))
  });
  return nodes;
}

export function faqStructuredData(lang) {
  const faqs = readJSON('faqs').filter(f => f.status === 'published').slice(0, 8);
  if (!faqs.length) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: lang === 'zh' ? (f.questionZh || f.question) : f.question,
      acceptedAnswer: { '@type': 'Answer', text: lang === 'zh' ? (f.answerZh || f.answer) : f.answer }
    }))
  };
}
