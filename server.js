const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const DATA = path.join(ROOT, 'data');

const ADMIN_TOKEN = 'chinahospital-admin-2026';

function loadConfig() {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8')); }
  catch (e) { return {}; }
}
const CONFIG = loadConfig();
const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY || CONFIG.deepseekApiKey || '';
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || CONFIG.deepseekModel || 'deepseek-chat';
const DEEPSEEK_ENDPOINT = 'https://api.deepseek.com/chat/completions';
const AI_MODE = process.env.AI_MODE || CONFIG.aiMode || 'local'; // 'local' = 本地知识库优先, 'deepseek' = 大模型优先

// ---- i18n & SEO (share the exact same data with the browser) ----
const i18nModule = require(path.join(PUBLIC, 'js', 'i18n.js'));
const I18N = i18nModule.I18N;
const LANGS = i18nModule.LANGS;
const LANG_CODES = i18nModule.LANG_CODES;
for (const pack of ['i18n-asia.js', 'i18n-west.js']) {
  try { Object.assign(I18N, require(path.join(PUBLIC, 'js', pack))); }
  catch (e) { /* language pack not present yet */ }
}
const SITE_ORIGIN = process.env.SITE_ORIGIN || CONFIG.siteOrigin || '';
// Optional Google launch settings (env vars take precedence; safe to leave empty).
const GTM_ID = process.env.GTM_ID || CONFIG.gtmId || '';
const GSC_VERIFICATION = process.env.GSC_VERIFICATION || CONFIG.gscVerification || '';
const ORG_BR = process.env.ORG_BR || CONFIG.orgBusinessRegistration || '';
const GA_MEASUREMENT_ID = process.env.GA_MEASUREMENT_ID || CONFIG.gaMeasurementId || '';

const SEO_PAGES = {
  'index.html': 'hero.title', 'hospitals.html': 'hospitals.title',
  'departments.html': 'departments.title', 'doctors.html': 'doctors.title',
  'guide.html': 'guide.title', 'about.html': 'about.title',
  'process.html': 'nav.process',
  'news.html': 'nav.news', 'rankings.html': 'nav.rankings', 'specialty-rankings.html': 'nav.specialtyRankings', 'search.html': 'nav.search',
  'ai-chat.html': 'chat.title', 'hospital-detail.html': 'detail.about', 'news-detail.html': 'nav.news',
  'specialty-detail.html': 'nav.specialtyRankings'
};
const SEO_DESC = {
  'index.html': 'hero.sub', 'hospitals.html': 'hospitals.sub',
  'departments.html': 'departments.sub', 'doctors.html': 'doctors.sub',
  'guide.html': 'guide.sub', 'about.html': 'footer.desc',
  'process.html': 'seo.process.desc',
  'news.html': 'seo.news.desc', 'rankings.html': 'seo.rankings.desc', 'specialty-rankings.html': 'seo.specialtyRankings.desc', 'search.html': 'seo.search.desc',
  'ai-chat.html': 'chat.hello', 'hospital-detail.html': 'footer.desc', 'news-detail.html': 'seo.news.desc',
  'specialty-detail.html': 'seo.specialtyRankings.desc'
};

function tr(lang, key) {
  return (I18N[lang] && I18N[lang][key]) || (I18N.en && I18N.en[key]) || '';
}
function escAttr(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function originOf(req) {
  if (SITE_ORIGIN) return SITE_ORIGIN.replace(/\/$/, '');
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
  const proto = req.headers['x-forwarded-proto'] || 'http';
  return proto + '://' + host;
}

function buildKnowledgeContext(question) {
  const hospitals = readJSON('hospitals').filter(h => h.status === 'published');
  const departments = readJSON('departments').filter(d => d.status === 'published');
  const doctors = readJSON('doctors').filter(d => d.status === 'published');
  const faqs = readJSON('faqs').filter(f => f.status === 'published');
  const specialtyRankings = readJSON('specialty-rankings').filter(s => s.status === 'published');

  // Retrieve only the most relevant records so the prompt stays small even with 1000+ doctors.
  const q = (question || '').toLowerCase();
  const tokens = q.replace(/[^\p{L}\p{N}]+/gu, ' ').split(/\s+/).filter(x => x.length >= 2);
  function relevance(item) {
    const text = JSON.stringify(item).toLowerCase();
    let s = 0;
    for (const tk of tokens) if (text.indexOf(tk) >= 0) s += tk.length;
    return s;
  }
  function topN(list, n, boost) {
    const scored = list.map((item, i) => ({ item, s: relevance(item) + (boost ? boost(item) : 0) - i * 0.001 }));
    scored.sort((a, b) => b.s - a.s);
    return scored.slice(0, n).map(x => x.item);
  }
  // Always include the featured/top-ranked hospitals and doctors, plus keyword matches.
  const hSel = topN(hospitals, 15, h => (h.featured ? 12 : 0) + (h.ranking ? 4 : 0));
  const docSel = topN(doctors, 20, d => (d.rank && d.rank <= 20 ? 10 : 0) + (d.featured ? 6 : 0));

  const hLines = hSel.map(h => [
    `- ${h.name} / ${h.nameEn} | ${h.city}/${h.cityEn} | ${h.type} | ${h.level}`,
    `  地址: ${h.address || '见官网'} | 电话: ${h.phone || '见官网'} | 网站: ${h.website}`,
    `  科室: ${(h.specialties||[]).join('、')}`,
    `  服务: ${(h.services||[]).join('、')}`,
    `  语言: ${(h.languages||[]).join('、')} | 保险: ${(h.insurance||[]).join('、')}`,
    `  排名: ${h.ranking||''}`
  ].join('\n')).join('\n');

  const dLines = departments.map(d => `- ${d.name}/${d.nameEn}（${d.hospitalId}，排名#${d.rank}）: ${d.intro||''}`).join('\n');
  const docLines = docSel.map(d => `- ${d.name}/${d.nameEn}（${d.hospitalId}，评分${d.score}，排名#${d.rank}）: ${d.specialty||''} / ${d.specialtyEn||''}`).join('\n');
  const faqLines = faqs.map(f => `Q: ${f.question}\nA: ${f.answer}`).join('\n');
  const spSel = topN(specialtyRankings, 6);
  const spLines = spSel.map(s => `- ${s.name}/${s.nameEn}（${s.year}复旦榜，来源 ${s.sourceUrl}）前10: ${(s.hospitals||[]).map(h=>`${h.rank}.${h.name}`).join('、')}`).join('\n');

  return `医院库共 ${hospitals.length} 家，医生库共 ${doctors.length} 位，科室排名榜共 ${specialtyRankings.length} 个。以下为与问题最相关的记录：\n医院数据:\n${hLines}\n\n科室数据:\n${dLines}\n\n医生数据:\n${docLines}\n\n科室排名（复旦版，每科前10）:\n${spLines}\n\n常见问题:\n${faqLines}`;
}

function buildSystemPrompt(lang, question) {
  const zh = lang === 'zh';
  const rules = zh
    ? `你是 hospitalchina.org 的免费国际患者就医助手。严格遵守：
1. 直接、完整地回答用户问题。本网站和你的回答完全免费。
2. 只根据提供的医院、科室、医生、FAQ数据回答，不要编造。数据里有的信息（电话、地址、费用、保险、排名、预约方式）要具体给出。
3. 绝对不要引导用户加微信、留联系方式、提交表单、联系协调员或任何付费/收费服务。本站不提供收费咨询。用户问联系方式时，直接给出医院的电话和网站即可。
4. 绝对不要提供疾病诊断、用药建议或治疗方案。遇到此类问题，简短拒绝并建议咨询执业医师，然后主动提供相关的医院/科室信息。
5. 用中文回答，简洁友好，用项目符号。
6. 紧急医疗情况提示拨打120。
7. 如果不确定，直接说不清楚，并给出你知道的相关信息。

以下是网站数据：
`
    : `You are the FREE international patient assistant of hospitalchina.org. Strict rules:
1. Answer directly and completely. This website and your answers are completely free.
2. Answer ONLY using the provided hospital, department, doctor and FAQ data. Never invent information. When data exists (phone, address, costs, insurance, rankings, booking), give the specifics.
3. NEVER ask users to add WeChat, leave contact details, submit forms, contact coordinators, or use any paid/paid service. This site does not offer paid consultations. If asked for contacts, just give the hospital's phone and website.
4. NEVER provide disease diagnosis, medication advice or treatment plans. Briefly decline such questions, advise consulting a qualified physician, then proactively provide relevant hospital/department information.
5. Answer in English, concise and friendly, with bullet points.
6. For medical emergencies, advise calling 120 in China.
7. If unsure, say so directly and share whatever related information you do know.

Website data:
`;
  return rules + buildKnowledgeContext(question);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function readJSON(name) {
  const file = path.join(DATA, name + '.json');
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return [];
  }
}

function writeJSON(name, data) {
  const file = path.join(DATA, name + '.json');
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

function send(res, status, data, type) {
  res.writeHead(status, {
    'Content-Type': type || 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
  });
  res.end(typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch (e) { resolve({}); }
    });
  });
}

function isAdmin(req) {
  return req.headers.authorization === 'Bearer ' + ADMIN_TOKEN;
}

function uid(prefix) {
  return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function filterList(list, q) {
  let out = list;
  if (q.status) out = out.filter((x) => x.status === q.status);
  if (q.city) out = out.filter((x) => (x.city || '').toLowerCase().includes(q.city.toLowerCase()));
  if (q.type) out = out.filter((x) => x.type === q.type);
  if (q.specialty) out = out.filter((x) => JSON.stringify(x.specialties || x.specialty || '').toLowerCase().includes(q.specialty.toLowerCase()));
  if (q.keyword) {
    const k = q.keyword.toLowerCase();
    out = out.filter((x) => JSON.stringify(x).toLowerCase().includes(k));
  }
  return out;
}

function handleAPI(req, res, pathname, query, body) {
  const method = req.method;
  const parts = pathname.split('/').filter(Boolean); // ['api','hospitals','id']
  const resource = parts[1];
  const id = parts[2];
  const action = parts[3];

  const resources = ['hospitals', 'departments', 'doctors', 'reviews', 'faqs', 'news', 'specialty-rankings'];

  if (resource === 'auth' && pathname === '/api/auth/login' && method === 'POST') {
    if (body.username === 'admin' && body.password === 'admin123') {
      return send(res, 200, { token: ADMIN_TOKEN, username: 'admin' });
    }
    return send(res, 401, { error: 'Invalid credentials' });
  }

  if (resource === 'chat' && pathname === '/api/chat' && method === 'POST') {
    return handleChat(req, res, body);
  }

  if (resource === 'ai' && pathname === '/api/ai/status') {
    return send(res, 200, {
      provider: AI_MODE === 'local' ? 'local-knowledge-base' : (DEEPSEEK_KEY ? 'DeepSeek' : 'local-knowledge-base'),
      model: AI_MODE === 'local' ? 'enhanced-knowledge-base' : (DEEPSEEK_KEY ? DEEPSEEK_MODEL : 'keyword-matching'),
      mode: AI_MODE,
      configured: !!DEEPSEEK_KEY,
      kbCount: readJSON('kb').length
    });
  }

  if (resource === 'stats' && pathname === '/api/stats') {
    return send(res, 200, {
      hospitals: readJSON('hospitals').filter(h => h.status === 'published').length,
      departments: readJSON('departments').filter(d => d.status === 'published').length,
      doctors: readJSON('doctors').filter(d => d.status === 'published').length,
      reviews: readJSON('reviews').filter(r => r.status === 'approved').length
    });
  }

  if (resources.includes(resource)) {
    let list = readJSON(resource);

    if (method === 'GET' && !id) {
      const filtered = filterList(list, query);
      if (query.page) {
        const page = parseInt(query.page) || 1;
        const size = parseInt(query.size) || 12;
        const start = (page - 1) * size;
        return send(res, 200, { total: filtered.length, page, size, items: filtered.slice(start, start + size) });
      }
      return send(res, 200, filtered);
    }

    if (method === 'GET' && id) {
      const item = list.find((x) => x.id === id);
      return item ? send(res, 200, item) : send(res, 404, { error: 'Not found' });
    }

    if (method === 'POST' && !id) {
      // Public can submit reviews
      if (resource === 'reviews' && !isAdmin(req)) {
        const item = { id: uid('rev'), status: 'pending', createdAt: new Date().toISOString(), ...body };
        list.push(item);
        writeJSON(resource, list);
        return send(res, 201, { id: item.id, status: 'pending' });
      }
      if (!isAdmin(req)) return send(res, 401, { error: 'Unauthorized' });
      const item = { id: uid(resource.slice(0, 3)), status: body.status || 'published', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), ...body };
      list.push(item);
      writeJSON(resource, list);
      return send(res, 201, item);
    }

    if (method === 'PUT' && id) {
      if (!isAdmin(req)) return send(res, 401, { error: 'Unauthorized' });
      const idx = list.findIndex((x) => x.id === id);
      if (idx === -1) return send(res, 404, { error: 'Not found' });
      list[idx] = { ...list[idx], ...body, updatedAt: new Date().toISOString() };
      writeJSON(resource, list);
      return send(res, 200, list[idx]);
    }

    if ((method === 'DELETE' && id) || (method === 'POST' && id === 'delete')) {
      if (!isAdmin(req)) return send(res, 401, { error: 'Unauthorized' });
      list = list.filter((x) => x.id !== id);
      writeJSON(resource, list);
      return send(res, 200, { ok: true });
    }
  }

  return send(res, 404, { error: 'API endpoint not found' });
}

async function callDeepSeek(question, lang, history) {
  const messages = [
    { role: 'system', content: buildSystemPrompt(lang, question) }
  ];
  if (Array.isArray(history)) {
    for (const h of history.slice(-6)) {
      if (!h || !h.role || !h.content) continue;
      if (h.role !== 'user' && h.role !== 'assistant') continue;
      messages.push({ role: h.role, content: String(h.content).slice(0, 2000) });
    }
  }
  messages.push({ role: 'user', content: question });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const resp = await fetch(DEEPSEEK_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + DEEPSEEK_KEY },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        messages,
        temperature: 0.3,
        max_tokens: 1200,
        stream: false
      }),
      signal: controller.signal
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error?.message || ('HTTP ' + resp.status));
    const answer = data.choices?.[0]?.message?.content;
    if (!answer) throw new Error('Empty response from model');
    return { answer: answer.trim(), usage: data.usage || null };
  } finally {
    clearTimeout(timer);
  }
}

const SYNONYMS = {
  '签证': ['visa','入境','落地签','免签','s2','医疗签证','过境签'],
  '预约': ['挂号','book','appointment','预定','约号','约医生','register'],
  '费用': ['多少钱','价格','收费','花费','price','cost','报销','付费'],
  '保险': ['直付','理赔','aetna','cigna','bupa','allianz','axa','msh','医保'],
  '医院': ['hospital','医院','医疗中心','诊所'],
  '医生': ['doctor','专家','大夫','教授','院士','名医'],
  '科室': ['department','科','专科'],
  '肿瘤': ['癌症','cancer','oncology','化疗','放疗','肺癌','肝癌','胃癌','乳腺癌'],
  '骨科': ['骨折','关节','脊柱','orthopedic','bone','膝盖','腰','腿'],
  '眼科': ['眼睛','cataract','白内障','近视','视力','青光眼','ophthalmic'],
  '中医': ['tcm','针灸','中药','acupuncture','康复','推拿'],
  '翻译': ['interpret','language','英语','english','日语','法语','俄语'],
  '急诊': ['emergency','120','救护车','急救'],
  '博鳌': ['boao','乐城','海南','hainan','先行区','新药'],
  '免费': ['free','不收费','收费','付费','多少钱'],
  '联系': ['contact','联系方式','怎么联系'],
  '推荐': ['推荐', 'recommend hospital', 'top hospital'],
  '免费': ['free','不收费','不要钱']
};

function expandQuestion(q) {
  const lower = q.toLowerCase();
  const expanded = new Set([lower]);
  for (const [canonical, synonyms] of Object.entries(SYNONYMS)) {
    if (lower.includes(canonical)) synonyms.forEach(s => expanded.add(s.toLowerCase()));
    for (const s of synonyms) {
      if (lower.includes(s.toLowerCase())) { expanded.add(canonical); synonyms.forEach(x => expanded.add(x.toLowerCase())); }
    }
  }
  return expanded;
}

function tokenize(text) {
  const lower = text.toLowerCase();
  const tokens = [];
  const latin = lower.match(/[a-z0-9]+/g) || [];
  tokens.push(...latin.filter(t => t.length > 1));
  const cjk = lower.match(/[\u4e00-\u9fa5]+/g) || [];
  for (const seg of cjk) {
    if (seg.length <= 2) { tokens.push(seg); continue; }
    for (let i = 0; i < seg.length - 1; i++) tokens.push(seg.slice(i, i + 2));
    for (const common of ['医院','医生','签证','预约','费用','保险','肿瘤','骨科','眼科','中医','急诊','翻译','推荐','免费','联系','北京','上海','广州','成都','海南']) {
      if (seg.includes(common)) tokens.push(common);
    }
  }
  return tokens;
}

function localChat(question, lang) {
  const kb = readJSON('kb');
  const expanded = expandQuestion(question);
  const qTokens = new Set(tokenize(question));
  expanded.forEach(e => tokenize(e).forEach(t => qTokens.add(t)));

  let best = null, bestScore = 0;
  for (const item of kb) {
    let score = 0;
    const keys = item.keywords || [];
    for (const k of keys) {
      const kl = k.toLowerCase();
      if (expanded.has(kl) || question.toLowerCase().includes(kl)) {
        score += kl.length > 3 ? 3 : 2;
      } else {
        const kTokens = tokenize(k);
        let overlap = 0;
        for (const kt of kTokens) if (qTokens.has(kt)) overlap++;
        if (overlap > 0) score += overlap;
      }
    }
    // 疑问意图优先：问"多少钱/费用"时费用条目加权；问"哪家医院/推荐"时具体医院条目由医院名逻辑处理
    if (/多少钱|费用|how much|cost|price/i.test(question) && (item.id === 'k086' || item.id === 'k006')) score += 6;
    if (/血液病|血液科|白血病|淋巴瘤|hematology|leukemia/i.test(question) && item.id === 'k085') score += 6;
    if (item.id && question.toLowerCase().includes(item.id.toLowerCase())) score += 5;
    // 具体医院名/医生名命中时大幅加权，避免被通用条目抢占
    const specificNames = ['协和','华山','瑞金','华西','积水潭','和睦家','嘉会','百汇','博鳌','眼科中心','肿瘤医院','周良辅','赫捷','郑树森'];
    for (const name of specificNames) {
      if (question.includes(name) && keys.some(k => k.includes(name) || (item.answerZh || '').includes(name) || (item.answer || '').includes(name))) {
        score += 4;
      }
    }
    if (score > bestScore) { bestScore = score; best = item; }
  }

  if (best && bestScore >= 2) {
    const answer = lang === 'zh' ? (best.answerZh || best.answer) : (best.answerEn || best.answer);
    return {
      answer,
      source: 'knowledge-base',
      kbId: best.id,
      related: best.related || [],
      confidence: Math.min(0.98, 0.55 + bestScore * 0.06)
    };
  }

  const fallback = lang === 'zh'
    ? '我还没有这个问题的具体答案。您可以问我：来华签证（S2、免签）、医院和科室推荐、医生排名、预约方式、费用与保险、翻译服务、急诊电话、行前准备等——我都能直接回答。实际医疗诊断请咨询执业医师。'
    : "I don't have a specific answer for that yet. I can directly help with: China medical visas (S2, visa-free), hospital and department recommendations, doctor rankings, appointments, costs and insurance, interpreters, emergency numbers and trip preparation. For medical diagnosis, please consult a qualified physician.";
  return { answer: fallback, source: 'fallback', related: [], confidence: 0.2 };
}

async function handleChat(req, res, body) {
  const question = (body.question || '').trim();
  const lang = body.lang || 'en';
  if (!question) return send(res, 400, { error: 'Empty question' });

  const local = localChat(question, lang);

  if (AI_MODE === 'local') {
    if (local.source === 'knowledge-base') {
      local.model = 'local-knowledge-base';
      return send(res, 200, local);
    }
    if (DEEPSEEK_KEY) {
      try {
        const result = await callDeepSeek(question, lang, body.history);
        return send(res, 200, { answer: result.answer, source: 'deepseek', model: DEEPSEEK_MODEL, usage: result.usage, related: [], confidence: 0.9 });
      } catch (e) {
        console.error('DeepSeek API error:', e.message);
      }
    }
    local.model = 'local-knowledge-base';
    return send(res, 200, local);
  }

  if (DEEPSEEK_KEY) {
    try {
      const result = await callDeepSeek(question, lang, body.history);
      return send(res, 200, { answer: result.answer, source: 'deepseek', model: DEEPSEEK_MODEL, usage: result.usage, related: [], confidence: 0.95 });
    } catch (e) {
      console.error('DeepSeek API error:', e.message);
    }
  }

  local.model = 'local-knowledge-base';
  return send(res, 200, local);
}

// Strip a /{lang}/ prefix and return the language plus the real file path.
function resolveLocalizedPath(pathname) {
  const m = pathname.match(/^\/([a-z]{2})(?=\/|$)/);
  if (m && LANG_CODES.indexOf(m[1]) >= 0) {
    let rest = pathname.slice(m[0].length);
    if (!rest || rest === '/') rest = '/index.html';
    return { lang: m[1], file: rest };
  }
  return { lang: 'en', file: pathname === '/' ? '/index.html' : pathname };
}

function buildAlternateTags(req, page) {
  const origin = originOf(req);
  const enPath = page === 'index.html' ? '/' : '/' + page;
  let tags = LANGS.map(l => {
    const href = l.code === 'en' ? origin + enPath : origin + '/' + l.code + (page === 'index.html' ? '/' : '/' + page);
    return `<link rel="alternate" hreflang="${l.hreflang}" href="${href}">`;
  }).join('\n    ');
  tags += `\n    <link rel="alternate" hreflang="x-default" href="${origin + enPath}">`;
  return tags;
}

function injectSEO(html, lang, page, req, query) {
  const origin = originOf(req);
  const info = LANGS.filter(l => l.code === lang)[0] || LANGS[0];
  let pageName = tr(lang, SEO_PAGES[page] || 'nav.home');
  let description = tr(lang, SEO_DESC[page] || 'footer.desc').replace(/<[^>]+>/g, '').slice(0, 180);
  // Dynamic news article meta
  if (page === 'news-detail.html' && query && query.id) {
    try {
      const article = readJSON('news').filter(n => n.id === query.id)[0];
      if (article) {
        pageName = (lang === 'zh' ? (article.title || article.titleEn) : (article.titleEn || article.title));
        description = (lang === 'zh' ? (article.summary || article.summaryEn) : (article.summaryEn || article.summary)).replace(/<[^>]+>/g, '').slice(0, 180);
      }
    } catch (e) { /* keep generic meta */ }
  }
  // Dynamic specialty ranking meta
  if (page === 'specialty-detail.html' && query && query.id) {
    try {
      const sp = readJSON('specialty-rankings').filter(s => s.id === query.id)[0];
      if (sp) {
        pageName = lang === 'zh' ? (sp.name + '排名') : ((sp.nameEn || sp.name) + ' Ranking');
        description = (lang === 'zh' ? (sp.intro || sp.name) : (sp.introEn || sp.nameEn || sp.name))
          .replace(/<[^>]+>/g, '').slice(0, 180);
      }
    } catch (e) { /* keep generic meta */ }
  }
  let keywords = tr(lang, 'seo.keywords') || 'China hospitals, international patients, medical treatment in China, hospital rankings';
  const qs = ((page === 'news-detail.html' || page === 'specialty-detail.html') && query && query.id) ? ('?id=' + encodeURIComponent(query.id)) : '';
  if (page === 'news-detail.html' && query && query.id) {
    try {
      const a = readJSON('news').filter(n => n.id === query.id)[0];
      if (a && Array.isArray(a.tags) && a.tags.length) keywords = a.tags.join(', ') + ', ' + keywords;
    } catch (e) { /* keep generic keywords */ }
  }
  if (page === 'specialty-detail.html' && query && query.id) {
    try {
      const sp = readJSON('specialty-rankings').filter(s => s.id === query.id)[0];
      if (sp) {
        const names = (sp.hospitals || []).slice(0, 5).map(h => lang === 'zh' ? h.name : (h.nameEn || h.name));
        keywords = [(lang === 'zh' ? sp.name : (sp.nameEn || sp.name)), '医院排名', ...names].join(', ') + ', ' + keywords;
      }
    } catch (e) { /* keep generic keywords */ }
  }
  const canonical = lang === 'en'
    ? origin + (page === 'index.html' ? '/' : '/' + page) + qs
    : origin + '/' + lang + (page === 'index.html' ? '/' : '/' + page) + qs;
  const ogLocale = info.locale;
  const alternates = buildAlternateTags(req, page);

  const gscMeta = GSC_VERIFICATION ? `<meta name="google-site-verification" content="${escAttr(GSC_VERIFICATION)}">` : '';
  const gtmScript = GTM_ID ? `<script async src="https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());</script>` : '';
  // GA4 direct injection only when GTM is absent — GTM normally manages GA4 tags itself,
  // so injecting both would double-count pageviews.
  const gaugeId = JSON.stringify(GA_MEASUREMENT_ID);
  const gaScript = (!GTM_ID && GA_MEASUREMENT_ID) ? `<script async src="https://www.googletagmanager.com/gtag.js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${gaugeId});</script>` : '';
  const orgId = origin + '/#organization';
  const webId = origin + '/#website';
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalOrganization',
        '@id': orgId,
        name: 'China International Hospital Alliance',
        alternateName: ['China International Hospital Alliance', '中国国际医院联盟', 'hospitalchina.org'],
        url: origin + '/',
        logo: origin + '/assets/logo.svg',
        image: origin + '/assets/hospital-alliance-logo.png',
        description: 'An international medical alliance connecting China\'s top hospitals and experts to provide overseas patients with comprehensive, caring, cost-effective one-stop healthcare services.',
        email: 'timirry@foxmail.com',
        address: { '@type': 'PostalAddress', addressCountry: 'CN' },
        areaServed: { '@type': 'Place', name: 'Worldwide' },
        sameAs: ['https://wa.me/timirry'],
        ...(ORG_BR ? { identifier: { '@type': 'PropertyValue', name: 'Business Registration Number', value: ORG_BR } } : {})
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
    <meta property="og:locale" content="${ogLocale}">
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
  // Remove the original description meta, then add the full SEO block before </head>.
  out = out.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, '');
  out = out.replace(/<\/head>/i, seoHead + '\n</head>');
  // Load language packs after i18n.js defines I18N, before any rendering script runs.
  const i18nTag = '<script src="js/i18n.js"></script>';
  out = out.replace(i18nTag, i18nTag + '<script src="js/i18n-asia.js"></script><script src="js/i18n-west.js"></script>');
  return out;
}

function serveRobots(res, req) {
  const origin = originOf(req);
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin.html',
    'Disallow: /api/',
    `Sitemap: ${origin}/sitemap.xml`,
    ''
  ].join('\n');
  send(res, 200, body, 'text/plain; charset=utf-8');
}

function serveSitemap(res, req) {
  const origin = originOf(req);
  const today = new Date().toISOString().slice(0, 10);
  const pages = ['index.html', 'hospitals.html', 'departments.html', 'doctors.html', 'rankings.html', 'specialty-rankings.html', 'process.html', 'news.html', 'search.html', 'guide.html', 'about.html', 'ai-chat.html'];
  let out = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';
  for (const page of pages) {
    for (const l of LANGS) {
      const href = l.code === 'en'
        ? origin + (page === 'index.html' ? '/' : '/' + page)
        : origin + '/' + l.code + (page === 'index.html' ? '/' : '/' + page);
      out += `  <url><loc>${href}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>${page === 'index.html' ? '1.0' : '0.8'}</priority>`;
      for (const alt of LANGS) {
        const ahref = alt.code === 'en'
          ? origin + (page === 'index.html' ? '/' : '/' + page)
          : origin + '/' + alt.code + (page === 'index.html' ? '/' : '/' + page);
        out += `<xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${ahref}"/>`;
      }
      out += '</url>\n';
    }
  }
  // News detail pages (English canonical + Chinese variant, with hreflang alternates).
  try {
    const news = readJSON('news').filter(n => n.status === 'published');
    for (const n of news) {
      const enUrl = origin + '/news-detail.html?id=' + encodeURIComponent(n.id);
      const zhUrl = origin + '/zh/news-detail.html?id=' + encodeURIComponent(n.id);
      const mod = (n.date || '').match(/^\d{4}-\d{2}/) ? n.date + '-01' : today;
      out += `  <url><loc>${enUrl}</loc><lastmod>${mod}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority><xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/><xhtml:link rel="alternate" hreflang="zh-CN" href="${zhUrl}"/></url>\n`;
    }
  } catch (e) { /* news data not present yet */ }
  // Specialty ranking detail pages (English canonical + Chinese variant).
  try {
    const specs = readJSON('specialty-rankings').filter(s => s.status === 'published');
    for (const s of specs) {
      const enUrl = origin + '/specialty-detail.html?id=' + encodeURIComponent(s.id);
      const zhUrl = origin + '/zh/specialty-detail.html?id=' + encodeURIComponent(s.id);
      out += `  <url><loc>${enUrl}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority><xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/><xhtml:link rel="alternate" hreflang="zh-CN" href="${zhUrl}"/></url>\n`;
    }
  } catch (e) { /* specialty ranking data not present yet */ }
  out += '</urlset>\n';
  send(res, 200, out, 'application/xml; charset=utf-8');
}

function serveStatic(res, pathname, lang, req, query) {
  let file = pathname === '/' ? '/index.html' : pathname;
  if (file.includes('..')) return send(res, 403, 'Forbidden', 'text/plain');
  let full = path.join(PUBLIC, file);
  if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    full = path.join(PUBLIC, 'index.html');
  }
  const ext = path.extname(full).toLowerCase();
  fs.readFile(full, (err, data) => {
    if (err) return send(res, 500, 'Server error', 'text/plain');
    if (ext === '.html') {
      const page = path.basename(full);
      data = Buffer.from(injectSEO(data.toString('utf8'), lang, page, req, query), 'utf8');
    }
    send(res, 200, data, MIME[ext] || 'application/octet-stream');
  });
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  let pathname = decodeURIComponent(parsed.pathname);

  if (req.method === 'OPTIONS') return send(res, 204, '');

  if (pathname === '/robots.txt') return serveRobots(res, req);
  if (pathname === '/sitemap.xml') return serveSitemap(res, req);

  if (pathname.startsWith('/api/')) {
    const body = (req.method === 'POST' || req.method === 'PUT') ? await parseBody(req) : {};
    try {
      return handleAPI(req, res, pathname, parsed.query, body);
    } catch (e) {
      return send(res, 500, { error: e.message });
    }
  }

  const localized = resolveLocalizedPath(pathname);
  serveStatic(res, localized.file, localized.lang, req, parsed.query);
});

server.listen(PORT, () => {
  console.log(`hospitalchina.org running at http://localhost:${PORT}`);
  console.log(`Admin: http://localhost:${PORT}/admin.html  (admin / admin123)`);
});
