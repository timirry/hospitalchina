// Long-tail SEO keyword and metadata generator for detail pages.
// Turns the site's existing specialty/news data into targeted, competitive
// long-tail phrases without inventing content. Used by seo.js at request time.

const CITY_TOKENS = {
  en: ['Beijing', 'Shanghai', 'Guangzhou'],
  zh: ['北京', '上海', '广州']
};

// Specialties with strong international-patient search demand get richer titles.
const HIGH_VALUE = new Set([
  'sp-oncology', 'sp-cardiology', 'sp-neurology', 'sp-orthopedics', 'sp-neurosurgery',
  'sp-ophthalmology', 'sp-obgyn', 'sp-pediatrics', 'sp-cardiac-surgery', 'sp-hematology',
  'sp-gastroenterology', 'urology', 'sp-urology', 'sp-respiratory', 'sp-endocrinology'
]);

function clean(s) { return String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(); }

function specialtyMeta(sp, lang) {
  const en = lang !== 'zh';
  const name = en ? clean(sp.nameEn || sp.name) : clean(sp.name);
  const year = sp.year || '2026';
  const top = (sp.hospitals || [])[0];
  const topName = top ? clean(en ? (top.nameEn || top.name) : top.name) : '';
  const count = (sp.hospitals || []).length || 10;
  const isHigh = HIGH_VALUE.has(sp.id);

  let title, description, keywords;
  if (en) {
    title = `${name} Hospitals in China: Top ${count} Ranking ${year} | hospitalchina.org`;
    description = clean(sp.introEn || sp.intro).slice(0, 150) +
      ` Compare China's top ${count} ${name.toLowerCase()} hospitals from the ${year} Fudan specialty ranking.` +
      (topName ? ` Leading center: ${topName}.` : '');
    keywords = [
      `best ${name.toLowerCase()} hospitals in China`,
      `top ${name.toLowerCase()} hospitals China ${year}`,
      `${name.toLowerCase()} ranking China`,
      `china ${name.toLowerCase()} hospital ranking`,
      isHigh ? `best ${name.toLowerCase()} hospital in China for international patients` : `${name.toLowerCase()} hospital China`,
      topName ? `top ${name.toLowerCase()} hospital ${top.cityEn || ''}`.trim() : '',
      `${name.toLowerCase()} specialty ranking Fudan ${year}`,
      `leading ${name.toLowerCase()} centers in China`,
      `china hospital ranking ${year}`,
      `international patients ${name.toLowerCase()} treatment China`
    ].filter(Boolean);
  } else {
    // Mobile SERP truncates long titles — lead with the specialty, rank year and #1 hospital.
    title = topName ? `${name}医院排名${year}：${topName}等前${count}强` : `${name}医院排名${year}：中国前${count}强`;
    description = clean(sp.intro || sp.introEn).slice(0, 110) +
      ` 依据${year}复旦专科声誉排行榜，对比中国${name}排名前${count}的医院。` +
      (topName ? ` 榜首：${topName}。` : '') + ' 附国际患者预约与就诊指南。';
    keywords = [
      `${name}医院排名`,
      `中国${name}医院排名${year}`,
      `中国最好的${name}医院`,
      `${name}排行榜 复旦 ${year}`,
      `北京${name}医院排名`,
      `上海${name}医院排名`,
      `广州${name}医院排名`,
      `${name}专科排名中国`,
      `中国${name}顶级医院`,
      `来华就医 ${name}`
    ].filter(Boolean);
  }
  return { title, description: description.slice(0, 180), keywords: keywords.join(', ') };
}

function newsMeta(article, lang) {
  const en = lang !== 'zh';
  const title = en ? clean(article.titleEn || article.title) : clean(article.title || article.titleEn);
  const summary = en ? clean(article.summaryEn || article.summary) : clean(article.summary || article.summaryEn);
  const tags = Array.isArray(article.tags) ? article.tags.map(t => clean(t)) : [];
  const category = clean(article.category || article.categoryEn || '');
  const base = title.slice(0, 60);

  const keywords = en
    ? [base, `${category} China`, `China medical news ${article.date || ''}`.trim(),
       `international patients China`, `medical tourism China`,
       ...tags.map(t => `${t} China`)].filter(Boolean)
    : [base, `${category}中国`, `来华就医新闻`, `国际患者中国医疗`, ...tags].filter(Boolean);

  // Chinese detail titles omit the brand suffix to avoid mobile SERP truncation.
  const source = clean(article.source || '');
  const date = clean(article.date || '');
  const metaLine = en
    ? (source || date ? ` | Source: ${[source, date].filter(Boolean).join(', ')}` : '') + ' | International patient guide'
    : (source || date ? ` · 来源：${[source, date].filter(Boolean).join(' ')}` : '') + ' · 国际患者来华就医参考';
  return {
    title: en ? title + ' | hospitalchina.org' : title,
    description: (summary.slice(0, 130) + metaLine).slice(0, 180),
    keywords: [...new Set(keywords)].join(', ')
  };
}

export { specialtyMeta, newsMeta };
