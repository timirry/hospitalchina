// Server-side HTML pre-rendering for detail pages and homepage/list content.
// Makes real content visible to crawlers in the initial HTML response.
import { readJSON } from './data.js';
import { newsMeta, specialtyMeta } from './longtail.js';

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

function truncate(s, n = 180) {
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
    return lang === 'zh'
      ? `${name} - 医院介绍、国际部与预约指南`
      : `${name} | International Patient Guide & Hospital Profile`;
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
    return truncate(localField(entity, 'intro', lang), 175);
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
  } else if (page === 'news-detail.html') {
    const title = localField(entity, 'title', lang);
    const cat = catLabel(entity.category, lang);
    out = replaceOnce(out, '<h1 id="articleTitle" style="font-size:28px;line-height:1.4"></h1>',
      `<h1 id="articleTitle" style="font-size:28px;line-height:1.4">${esc(title)}</h1>`);
    out = replaceOnce(out, '<span id="crumbCat"></span>', `<span id="crumbCat">${esc(cat)}</span>`);
    out = replaceOnce(out, '<p class="en" id="articleMeta" style="margin-top:12px"></p>',
      `<p class="en" id="articleMeta" style="margin-top:12px">${esc([entity.source, entity.date, cat].filter(Boolean).join(' · '))}</p>`);
    out = replaceOnce(out, '<div class="panel" id="articleBody"></div>',
      `<div class="panel" id="articleBody"><p style="font-size:15.5px;line-height:2;color:var(--text)">${esc(localField(entity, 'summary', lang))}</p><p style="font-size:14px;line-height:1.9;color:var(--text-muted);margin-top:16px">${esc(lang === 'zh' ? (entity.summaryEn || '') : (entity.summary || ''))}</p></div>`);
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
      availableLanguage: entity.languages || undefined
    });
  } else if (page === 'news-detail.html') {
    nodes.push({
      '@type': 'Article', '@id': canonical + '#article',
      headline: title, description: truncate(localField(entity, 'summary', lang), 300),
      datePublished: entity.date || undefined,
      inLanguage: lang === 'zh' ? 'zh-CN' : 'en',
      publisher: { '@id': origin + '/#organization' },
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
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
