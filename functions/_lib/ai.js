// AI assistant logic ported from server.js (local knowledge base + free Workers AI + optional DeepSeek).
import { readJSON } from './data.js';

const DEEPSEEK_ENDPOINT = 'https://api.deepseek.com/chat/completions';

function buildKnowledgeContext(question) {
  const hospitals = readJSON('hospitals').filter(h => h.status === 'published');
  const departments = readJSON('departments').filter(d => d.status === 'published');
  const doctors = readJSON('doctors').filter(d => d.status === 'published');
  const faqs = readJSON('faqs').filter(f => f.status === 'published');
  const specialtyRankings = readJSON('specialty-rankings').filter(s => s.status === 'published');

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
  '免费': ['free','不收费','收费','付费','多少钱','不要钱'],
  '联系': ['contact','联系方式','怎么联系'],
  '推荐': ['推荐', 'recommend hospital', 'top hospital']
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
    if (/多少钱|费用|how much|cost|price/i.test(question) && (item.id === 'k086' || item.id === 'k006')) score += 6;
    if (/血液病|血液科|白血病|淋巴瘤|hematology|leukemia/i.test(question) && item.id === 'k085') score += 6;
    if (item.id && question.toLowerCase().includes(item.id.toLowerCase())) score += 5;
    const specificNames = ['协和','华山','瑞金','华西','积水潭','和睦家','嘉会','百汇','博鳌','眼科中心','肿瘤医院','周良辅','赫捷','郑树森'];
    for (const name of specificNames) {
      if (question.includes(name) && keys.some(k => k.includes(name) || (item.answerZh || '').includes(name) || (item.answer || '').includes(name))) score += 4;
    }
    if (score > bestScore) { bestScore = score; best = item; }
  }
  if (best && bestScore >= 2) {
    const answer = lang === 'zh' ? (best.answerZh || best.answer) : (best.answerEn || best.answer);
    return { answer, source: 'knowledge-base', kbId: best.id, related: best.related || [], confidence: Math.min(0.98, 0.55 + bestScore * 0.06) };
  }
  const fallback = lang === 'zh'
    ? '我还没有这个问题的具体答案。您可以问我：来华签证（S2、免签）、医院和科室推荐、医生排名、预约方式、费用与保险、翻译服务、急诊电话、行前准备等——我都能直接回答。实际医疗诊断请咨询执业医师。'
    : "I don't have a specific answer for that yet. I can directly help with: China medical visas (S2, visa-free), hospital and department recommendations, doctor rankings, appointments, costs and insurance, interpreters, emergency numbers and trip preparation. For medical diagnosis, please consult a qualified physician.";
  return { answer: fallback, source: 'fallback', related: [], confidence: 0.2 };
}

async function callDeepSeek(question, lang, history, env) {
  const messages = [{ role: 'system', content: buildSystemPrompt(lang, question) }];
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
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + env.DEEPSEEK_API_KEY },
      body: JSON.stringify({ model: env.DEEPSEEK_MODEL || 'deepseek-chat', messages, temperature: 0.3, max_tokens: 1200, stream: false }),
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

function buildMessages(question, lang, history) {
  const messages = [{ role: 'system', content: buildSystemPrompt(lang, question) }];
  if (Array.isArray(history)) {
    for (const h of history.slice(-6)) {
      if (!h || !h.role || !h.content) continue;
      if (h.role !== 'user' && h.role !== 'assistant') continue;
      messages.push({ role: h.role, content: String(h.content).slice(0, 2000) });
    }
  }
  messages.push({ role: 'user', content: question });
  return messages;
}

async function callWorkersAI(question, lang, history, env) {
  const messages = buildMessages(question, lang, history);
  const model = env.WORKERS_AI_MODEL || '@cf/zai-org/glm-4.7-flash';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const result = await env.AI.run(model, {
      messages,
      max_tokens: 1200,
      temperature: 0.3
    });
    const answer = result?.response || result?.choices?.[0]?.message?.content;
    if (!answer) throw new Error('Empty response from Workers AI');
    return { answer: String(answer).trim(), model };
  } finally {
    clearTimeout(timer);
  }
}

export async function handleChat(body, env) {
  const question = (body.question || '').trim();
  const lang = body.lang || 'en';
  if (!question) return { status: 400, data: { error: 'Empty question' } };
  const local = localChat(question, lang);
  const key = env.DEEPSEEK_API_KEY || '';
  const mode = env.AI_MODE || 'local';
  const hasWorkersAI = !!(env.AI && typeof env.AI.run === 'function');

  // 1. Built-in knowledge base gives a direct, accurate answer — always free and instant.
  if (local.source === 'knowledge-base') {
    return { status: 200, data: { ...local, model: 'local-knowledge-base' } };
  }

  // 2. Cloudflare Workers AI — free daily allowance, no API key required (only if binding exists).
  if (hasWorkersAI && mode !== 'local') {
    try {
      const result = await callWorkersAI(question, lang, body.history, env);
      return { status: 200, data: { answer: result.answer, source: 'workers-ai', model: result.model, related: local.related || [], confidence: 0.9 } };
    } catch (e) { /* fall through */ }
  }

  // 3. DeepSeek — optional paid provider, used only when a key is configured.
  if (key && mode !== 'local') {
    try {
      const result = await callDeepSeek(question, lang, body.history, env);
      return { status: 200, data: { answer: result.answer, source: 'deepseek', model: env.DEEPSEEK_MODEL || 'deepseek-chat', usage: result.usage, related: [], confidence: 0.9 } };
    } catch (e) { /* fall through */ }
  }

  // 4. Local fallback.
  return { status: 200, data: { ...local, model: 'local-knowledge-base' } };
}

export function aiStatus(env) {
  const key = env.DEEPSEEK_API_KEY || '';
  const hasWorkersAI = !!(env.AI && typeof env.AI.run === 'function');
  const mode = env.AI_MODE || 'local';
  let provider = 'local-knowledge-base';
  let model = 'enhanced-knowledge-base';
  let configured = false;
  if (hasWorkersAI && mode !== 'local') {
    provider = 'Cloudflare Workers AI (free)';
    model = env.WORKERS_AI_MODEL || '@cf/zai-org/glm-4.7-flash';
    configured = true;
  } else if (key && mode !== 'local') {
    provider = 'DeepSeek';
    model = env.DEEPSEEK_MODEL || 'deepseek-chat';
    configured = true;
  }
  return { provider, model, mode, configured, kbCount: readJSON('kb').length };
}
