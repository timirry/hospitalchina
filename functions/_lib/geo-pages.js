// Server-rendered GEO answer pages (/qa, /topic) and llms.txt endpoints.
// All pages are complete HTML in the initial response, with answer-first prose,
// primary-source provenance, contextual internal links and explicit Schema.org data.
import { readJSON } from './data.js';
import { urlFor, originOf } from './seo.js';
import { esc, localField, truncate } from './ssr-content.js';
import {
  VERIFIED_AT, DATA_SNAPSHOT, getQa, getTopic, topicContent, computeStats,
  QA_CURATION, TOPIC_DEFS, MVP_NEWS_IDS
} from './geo-content.js';

const DETAIL_LANGS = [
  { code: 'en', hreflang: 'en', locale: 'en_US', dir: 'ltr' },
  { code: 'zh', hreflang: 'zh-CN', locale: 'zh_CN', dir: 'ltr' }
];

function canonicalFor(origin, lang, page, id) {
  return urlFor(origin, lang, page, id ? '?id=' + encodeURIComponent(id) : '');
}
function alternatesFor(origin, page, id) {
  return DETAIL_LANGS.map(l =>
    `<link rel="alternate" hreflang="${l.hreflang}" href="${esc(canonicalFor(origin, l.code, page, id))}">`
  ).join('\n    ') + `\n    <link rel="alternate" hreflang="x-default" href="${esc(canonicalFor(origin, 'en', page, id))}">`;
}
function headFor(origin, lang, title, description, canonical, alternates, graph) {
  const info = DETAIL_LANGS.find(l => l.code === lang) || DETAIL_LANGS[0];
  return `<!DOCTYPE html>
<html lang="${info.hreflang}" dir="${info.dir}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <link rel="icon" href="/assets/logo.svg">
  <link rel="stylesheet" href="/css/style.css">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#0b4a8f">
  <meta name="description" content="${esc(description)}">
  <meta property="og:locale" content="${info.locale}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="China International Hospital Alliance">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${origin}/assets/hospital-alliance-logo.png">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${esc(canonical)}">
    ${alternates}
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>
</head>
<body>
  <div id="headerMount"></div>`;
}
const FOOT = `
  <div id="footerMount"></div>
  <div id="chatMount"></div>
  <script src="/js/i18n.js"></script>
  <script src="/js/i18n-asia.js"></script>
  <script src="/js/i18n-west.js"></script>
  <script src="/js/content.js"></script>
  <script src="/js/common.js"></script>
  <script>if (typeof mountLayout === 'function') mountLayout('');</script>
</body>
</html>`;

function baseGraph(origin, canonical, lang) {
  const orgId = origin + '/#organization';
  return [
    {
      '@type': 'MedicalOrganization', '@id': orgId,
      name: 'China International Hospital Alliance',
      alternateName: ['China International Hospital Alliance', '中国国际医院联盟', 'hospitalchina.org'],
      url: origin + '/', logo: origin + '/assets/logo.svg',
      description: 'Free, independent information on Chinese hospitals with international services, specialty rankings and verified doctors. Not a paid referral or intermediary service.',
      email: 'timirry@foxmail.com',
      address: { '@type': 'PostalAddress', addressCountry: 'CN' },
      areaServed: { '@type': 'Place', name: 'Worldwide' }
    },
    { '@type': 'MedicalWebPage', '@id': canonical + '#webpage', url: canonical, inLanguage: lang === 'zh' ? 'zh-CN' : 'en',
      isPartOf: { '@id': origin + '/#website' }, lastReviewed: VERIFIED_AT,
      medicalAudience: { '@type': 'PatientAudience', audienceType: 'International patients' } }
  ];
}
function breadcrumbNode(origin, canonical, label, listUrl, labelList) {
  return {
    '@type': 'BreadcrumbList', '@id': canonical + '#breadcrumb',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
      { '@type': 'ListItem', position: 2, name: labelList, item: origin + listUrl },
      { '@type': 'ListItem', position: 3, name: label, item: canonical }
    ]
  };
}
function relatedCards(lang, specialtyId) {
  const hospitals = readJSON('hospitals').filter(h => h.status === 'published');
  const doctors = readJSON('doctors').filter(d => d.status === 'published' && d.specialty && d.specialtyEn && !/specialty$/i.test(d.specialtyEn) && (d.bio || d.specialtyDetail));
  const sp = specialtyId ? readJSON('specialty-rankings').find(s => s.id === specialtyId) : null;
  const pickedH = (sp && sp.hospitals ? sp.hospitals.slice(0, 3).map(x => hospitals.find(h => h.id === x.hospitalId)).filter(Boolean) : []);
  for (const h of hospitals.filter(x => x.featured)) {
    if (pickedH.length >= 3) break;
    if (!pickedH.includes(h)) pickedH.push(h);
  }
  const pickedD = doctors.slice().sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 3);
  const zh = lang === 'zh';
  const hHtml = pickedH.map(h => `<a href="hospital-detail?id=${esc(h.id)}" class="card" style="display:block"><div class="card-body"><span class="tag tag-green">${esc(localField(h, 'city', lang))}</span><h3 style="font-size:15px;margin:8px 0 4px;color:var(--primary)">${esc(localField(h, 'name', lang))}</h3><p class="text-muted" style="font-size:12px;margin:0">${esc(truncate(localField(h, 'intro', lang), 64))}</p></div></a>`).join('');
  const dHtml = pickedD.map(d => {
    const h = hospitals.find(x => x.id === d.hospitalId);
    return `<a href="doctor-detail?id=${esc(d.id)}" class="card" style="display:block"><div class="card-body"><span class="tag tag-outline">${esc(truncate(localField(d, 'specialty', lang), 36))}</span><h3 style="font-size:15px;margin:8px 0 4px;color:var(--primary)">${esc(d.name)}</h3><p class="text-muted" style="font-size:12px;margin:0">${esc(localField(h, 'name', lang))}</p></div></a>`;
  }).join('');
  return `<section class="section-sm" style="background:#f1f6fc" id="relatedEntities">
    <div class="section">
      <h2 class="section-title">${zh ? '相关医院与专家' : 'Related Hospitals &amp; Specialists'}</h2>
      <div class="grid grid-3" style="margin-bottom:18px">${hHtml}</div>
      <div class="grid grid-3">${dHtml}</div>
    </div>
  </section>`;
}
function ctaBlock(lang) {
  const zh = lang === 'zh';
  return `<section class="section-sm" style="background:#eef4fb">
    <div class="section" style="display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap">
      <div><h2 style="margin:0 0 6px;font-size:20px">${zh ? '免费获取医院与就诊信息' : 'Free hospital &amp; treatment information'}</h2>
      <p class="text-muted" style="margin:0;font-size:14px">${zh ? '本站完全免费，不收取咨询费，不提供付费中介服务；具体诊疗请以医院官方意见为准。' : 'Completely free — no consultation fees or paid intermediaries. Always follow the hospital’s medical advice.'}</p></div>
      <a href="guide" class="btn btn-primary">${zh ? '免费咨询 →' : 'Free information request →'}</a>
    </div>
  </section>`;
}
function provenanceBlock(lang, sources, notes) {
  const zh = lang === 'zh';
  const items = sources.filter(Boolean).map(([label, url]) => {
    const href = esc(url);
    return `<li><a href="${href}" target="_blank" rel="noopener noreferrer">${esc(label)}</a></li>`;
  }).join('');
  return `<div class="panel mt-20" id="geoSources">
    <h3 style="font-size:14px;margin:0 0 10px">${zh ? '数据来源与核验' : 'Sources &amp; verification'}</h3>
    <ul style="font-size:13px;line-height:1.9;margin:0 0 8px;padding-left:20px">${items}</ul>
    <p style="font-size:12px;color:var(--text-muted);margin:0">${esc(notes)}</p>
  </div>`;
}

function insuranceChecklist(lang) {
  const zh = lang === 'zh';
  const template = zh
    ? `主题：国际患者保险直付预核保咨询（[医院名称] / [计划名称]）
姓名（与护照一致）：
国籍 / 护照号后四位：
拟就诊医院与科室 / 国际部：
诊断或疑似病情（附英文病历与影像报告）：
预计就诊日期与门诊 / 住院类型：
保险公司与保单名称 / 会员号（可隐去敏感号段）：
请确认：① 该院该科室是否在网络内、能否直付；② 免赔额、赔付比例与年度上限；③ 是否需预授权与押金；④ 需提前提交哪些材料；⑤ 请邮件书面确认。`
    : `Subject: Direct-billing pre-verification request ([Hospital] / [Plan name])
Full name (as in passport):
Nationality / last 4 digits of passport:
Hospital, department & international office:
Diagnosis or condition (attach translated records & imaging reports):
Expected dates and outpatient / inpatient type:
Insurer, plan name & member ID (sensitive digits may be masked):
Please confirm: (1) in-network status & direct billing for this department; (2) deductible, coinsurance and annual limits; (3) pre-authorisation or deposit requirements; (4) documents required in advance; (5) written/email confirmation.`;
  const items = zh
    ? ['明细发票（逐项列明收费项目）', '详细收据与缴费凭条', '诊断证明（医院盖章）', '处方与检查 / 检验报告', '出院小结或门诊病历（及英文翻译件）', '保险公司要求的预授权与理赔申请表']
    : ['Itemized invoice listing every charge', 'Detailed receipt and payment slips', 'Diagnosis certificate (hospital-stamped)', 'Prescriptions and lab / imaging reports', 'Discharge summary or outpatient records (with English translation)', 'Pre-authorisation and claim forms required by the insurer'];
  return `<div class="panel mt-20" id="insuranceChecklist">
    <h3 style="font-size:15px;margin:0 0 10px">${zh ? '预核保邮件模板与理赔材料清单' : 'Pre-verification email template &amp; reimbursement checklist'}</h3>
    <p style="font-size:13px;line-height:1.8;margin:0 0 8px">${zh ? '将以下信息同时发给医院国际部与承保方，并索取书面或邮件确认；实际网络状态、免赔额与赔付以保单条款及医院书面答复为准。本站不代收保费、不承诺赔付。' : 'Send the details below to both the hospital international office and your insurer, and request written or email confirmation. Network status, deductibles and coverage are governed by policy terms and the hospital’s written reply. We do not collect premiums or guarantee claims.'}</p>
    <pre id="preAuthTemplate" style="white-space:pre-wrap;word-break:break-word;background:#f6f8fb;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12.5px;line-height:1.8;margin:0 0 12px">${esc(template)}</pre>
    <p style="font-size:13px;line-height:1.8;margin:0 0 6px"><strong>${zh ? '事后理赔材料清单' : 'Reimbursement document checklist'}</strong></p>
    <ol style="font-size:13px;line-height:1.8;margin:0 0 12px;padding-left:20px">${items.map(i => `<li>${esc(i)}</li>`).join('')}</ol>
    <p style="font-size:12px;color:var(--text-muted);line-height:1.8;margin:0 0 12px">${zh ? '多数保险公司要求英文翻译件，可请医院国际办公室协助开具；完整直付医院名单见' : 'Most insurers require English translations; ask the hospital’s international office for assistance. Full hospital list:'} <a href="topic?id=insurance-direct-billing" style="color:var(--primary)">${zh ? '保险直付对照表' : 'direct-billing table'}</a>${zh ? '，相关问答见' : ' · Related:'} <a href="qa?id=k061" style="color:var(--primary)">${zh ? '理赔材料问答' : 'reimbursement Q&amp;A'}</a>。</p>
    <a href="guide#consult" class="btn btn-outline">${zh ? '通过本站提交预核保咨询 →' : 'Submit pre-verification enquiry here →'}</a>
  </div>`;
}

function qaExtra(id, lang) {
  const zh = lang === 'zh';
  const h1 = readJSON('hospitals').find(h => h.id === 'h-001');
  if (id === 'k001' || id === 'k002') {
    return zh
      ? `<div class="panel mt-20" id="qaExtra"><h3 style="font-size:15px;margin:0 0 10px">2026 政策要点与一手来源</h3>
          <p style="line-height:1.9;margin:0 0 8px">中国网 2026-09 报道指出，目前来华就医尚缺独立医疗签证，多为 S2 签证、最长 180 天，跨境医疗直接结算刚起步，不足三成国际保险可直结；国家移民管理局 2025-06 解读将过境免签延长至 240 小时，外交部 2024-11 公告对部分国家公民实行 30 天单方面免签。</p>
          <p style="line-height:1.9;margin:0">政策会变动，办证材料与停留期限请以中国驻当地使领馆公告及医院国际部邀请函为准；签证安排见 <a href="topic?id=visa-entry" style="color:var(--primary)">一手来源汇编</a>，保险直付见 <a href="topic?id=insurance-direct-billing" style="color:var(--primary)">保险对照表</a>。</p></div>`
      : `<div class="panel mt-20" id="qaExtra"><h3 style="font-size:15px;margin:0 0 10px">2026 policy notes &amp; primary sources</h3>
          <p style="line-height:1.9;margin:0 0 8px">A China.org.cn report (2026-09) notes there is no standalone medical visa yet: treatment trips usually use the S2 visa (up to 180 days), and direct cross-border insurance settlement is still emerging, with under 30% of international insurance directly settleable. The NIA extended transit visa-free stay to 240 hours in 2025, and the MFA announced 30-day unilateral visa-free entry for eligible nationalities in 2024.</p>
          <p style="line-height:1.9;margin:0">Rules change — confirm documents and permitted stay with your local Chinese embassy and the hospital's international office. See our <a href="topic?id=visa-entry" style="color:var(--primary)">primary-source brief</a> and <a href="topic?id=insurance-direct-billing" style="color:var(--primary)">direct-billing table</a>.</p></div>`;
  }
  if (id === 'k005') {
    const steps = zh
      ? `<div class="panel mt-20" id="qaExtra"><h3 style="font-size:15px;margin:0 0 10px">直付前核验三步与政策背景</h3>
          <p style="line-height:1.9;margin:0 0 8px">① 将保单与计划名称发至医院国际部预核保；② 与保险公司确认该院是否在网络内、免赔额与赔付比例；③ 出发前取得书面或邮件确认。中国网 2026-09 报道指出，跨境医疗直接结算刚起步，不足三成国际保险可直接结算，因此预核保尤为必要。</p>
          <p style="line-height:1.9;margin:0">本站收录 12 家医院公开列明的 6 个国际保险品牌（Aetna、Cigna、Bupa、Allianz、AXA、MSH），逐院名单与站内咨询入口见 <a href="topic?id=insurance-direct-billing" style="color:var(--primary)">保险直付对照表</a>。</p></div>`
      : `<div class="panel mt-20" id="qaExtra"><h3 style="font-size:15px;margin:0 0 10px">Three-step pre-verification &amp; policy context</h3>
          <p style="line-height:1.9;margin:0 0 8px">① Send your policy details to the hospital's international office for pre-verification; ② confirm network status, deductible and coverage with your insurer; ③ obtain written or email confirmation before travel. A China.org.cn report (2026-09) notes direct cross-border settlement is still emerging, with under 30% of international insurance directly settleable.</p>
          <p style="line-height:1.9;margin:0">Our dataset lists 6 international insurers across 12 hospitals (Aetna, Cigna, Bupa, Allianz, AXA, MSH); see the <a href="topic?id=insurance-direct-billing" style="color:var(--primary)">direct-billing table</a> for the hospital list and in-platform enquiry links.</p></div>`;
    return steps + insuranceChecklist(lang);
  }
  if (id === 'k078') {
    const cityHub = [
      ['beijing-international-hospitals', '北京', 'Beijing'],
      ['shanghai-international-hospitals', '上海', 'Shanghai'],
      ['guangzhou-international-hospitals', '广州', 'Guangzhou'],
      ['chengdu-international-hospitals', '成都', 'Chengdu']
    ].map(([tid, czh, cen]) =>
      `<a href="topic?id=${tid}" style="color:var(--primary);margin-right:14px">${zh ? czh : cen} →</a>`
    ).join('');
    return zh
      ? `<div class="panel mt-20" id="qaExtra"><h3 style="font-size:15px;margin:0 0 10px">三档就医渠道对照（不是简单二选一）</h3>
          <div style="overflow-x:auto"><table class="data-table" style="width:100%;border-collapse:collapse;font-size:13px;line-height:1.7">
            <thead><tr><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">维度</th><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">公立普通门诊</th><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">公立特需 / 国际医疗部</th><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">私立 / 外资国际医院</th></tr></thead>
            <tbody>
              <tr><td style="padding:8px;border-bottom:1px solid var(--border)">定价</td><td style="padding:8px;border-bottom:1px solid var(--border)">政府指导价，<a href="prices" style="color:var(--primary)">官方价目</a></td><td style="padding:8px;border-bottom:1px solid var(--border)">市场调节价，需书面报价</td><td style="padding:8px;border-bottom:1px solid var(--border)">市场调节价，需书面报价</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid var(--border)">临床与语言</td><td style="padding:8px;border-bottom:1px solid var(--border)">专科实力最强，中文为主</td><td style="padding:8px;border-bottom:1px solid var(--border)">同一批资深专家，通常配双语员工</td><td style="padding:8px;border-bottom:1px solid var(--border)">双语服务与预约制为主，罕见重症多转诊公立</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid var(--border)">保险与急诊</td><td style="padding:8px;border-bottom:1px solid var(--border)">多为事后理赔；24 小时急诊科</td><td style="padding:8px;border-bottom:1px solid var(--border)">大型医院多签商保直付；依托本院急诊</td><td style="padding:8px;border-bottom:1px solid var(--border)">商保直付较常见；多为急症门诊</td></tr>
            </tbody>
          </table></div>
          <p style="line-height:1.9;margin:10px 0 0">选择顺序：先按病情查 <a href="specialty-rankings" style="color:var(--primary)">复旦专科声誉榜</a> 确定医院，再按语言与保险需求决定普通门诊或国际部。城市对照：<b>${cityHub}</b>；完整选院路径见 <a href="topic?id=international-patient-hospitals" style="color:var(--primary)">外国患者选院指南</a>，费用见 <a href="topic?id=treatment-cost-comparison" style="color:var(--primary)">三档费用对比</a>。</p>
        </div>`
      : `<div class="panel mt-20" id="qaExtra"><h3 style="font-size:15px;margin:0 0 10px">Three care tiers — not just a two-way choice</h3>
          <div style="overflow-x:auto"><table class="data-table" style="width:100%;border-collapse:collapse;font-size:13px;line-height:1.7">
            <thead><tr><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">Dimension</th><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">Public general outpatient</th><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">Public VIP / International Dept.</th><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">Private / International hospital</th></tr></thead>
            <tbody>
              <tr><td style="padding:8px;border-bottom:1px solid var(--border)">Pricing</td><td style="padding:8px;border-bottom:1px solid var(--border)">Government-guided, <a href="prices" style="color:var(--primary)">official prices</a></td><td style="padding:8px;border-bottom:1px solid var(--border)">Market-priced, written quote</td><td style="padding:8px;border-bottom:1px solid var(--border)">Market-priced, written quote</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid var(--border)">Care &amp; language</td><td style="padding:8px;border-bottom:1px solid var(--border)">Strongest specialty depth, mainly Chinese</td><td style="padding:8px;border-bottom:1px solid var(--border)">Same senior specialists, usually bilingual staff</td><td style="padding:8px;border-bottom:1px solid var(--border)">Bilingual &amp; appointment-based; complex cases often referred to public hospitals</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid var(--border)">Insurance &amp; emergency</td><td style="padding:8px;border-bottom:1px solid var(--border)">Usually reimbursement; 24-hour ED</td><td style="padding:8px;border-bottom:1px solid var(--border)">Direct billing common at major hospitals; host ED</td><td style="padding:8px;border-bottom:1px solid var(--border)">Direct billing common; urgent-care clinic rather than full ED</td></tr>
            </tbody>
          </table></div>
          <p style="line-height:1.9;margin:10px 0 0">Start with <a href="specialty-rankings" style="color:var(--primary)">specialty reputation rankings</a>, then choose the care tier by language and insurance needs. City guides: <b>${cityHub}</b>; see also <a href="topic?id=international-patient-hospitals" style="color:var(--primary)">how to choose a hospital</a> and <a href="topic?id=treatment-cost-comparison" style="color:var(--primary)">three-tier cost comparison</a>.</p>
        </div>`;
  }
  if (id === 'k019' && h1) {
    return zh
      ? `<div class="panel mt-20" id="qaExtra"><h3 style="font-size:15px;margin:0 0 10px">北京协和医院官方渠道与预约提示</h3>
          <p style="line-height:1.9;margin:0 0 8px">官方网址 <a href="${esc(h1.website)}" target="_blank" rel="noopener noreferrer">${esc(h1.website)}</a> · 电话 ${esc(h1.phone || '')} · 国际患者邮箱 ${esc(h1.email || '')}。${esc(h1.internationalDetail || '')}</p>
          <p style="line-height:1.9;margin:0">预约请通过医院官方渠道办理，就诊前核对科室、语言服务与保险直付范围；完整资料见 <a href="hospital-detail?id=h-001" style="color:var(--primary)">北京协和医院详情页</a>。</p></div>`
      : `<div class="panel mt-20" id="qaExtra"><h3 style="font-size:15px;margin:0 0 10px">PUMCH official contacts &amp; booking</h3>
          <p style="line-height:1.9;margin:0 0 8px">Official website <a href="${esc(h1.website)}" target="_blank" rel="noopener noreferrer">${esc(h1.website)}</a> · Phone ${esc(h1.phone || '')} · International email ${esc(h1.email || '')}. ${esc(h1.internationalDetailEn || '')}</p>
          <p style="line-height:1.9;margin:0">Book via the hospital's official channels and confirm department, language support and insurance before travel. Full profile: <a href="hospital-detail?id=h-001" style="color:var(--primary)">PUMCH hospital detail</a>.</p></div>`;
  }
  return '';
}

export function renderQaPage(qa, lang, request, env) {
  const origin = originOf(request, env);
  const canonical = canonicalFor(origin, lang, 'qa', qa.id);
  const kb = readJSON('kb').find(k => k.id === qa.id);
  if (!kb) return null;
  const zh = lang === 'zh';
  const answer = zh ? (kb.answerZh || kb.answer) : (kb.answerEn || kb.answer);
  const question = zh ? qa.questionZh : qa.questionEn;
  let title = question.length > 70 ? question.slice(0, 70) : question;
  let description = truncate(answer, 175);
  if (qa.id === 'k002') {
    title = zh ? 'S2医疗签证申请条件与材料（2026）' : 'S2 Medical Visa for China: Requirements & 2026 Rules';
    description = zh
      ? '中国 S2 医疗签证适用于来华治疗超过 30 天的人士，通常需医院邀请函、翻译病历与资金或保险证明；结合 2026 年政策报道与官方来源说明办理要点。'
      : 'China S2 medical visa for treatment over 30 days: hospital invitation letter, translated records and proof of funds, with 2026 policy sources and consulate verification notes.';
  } else if (qa.id === 'k019') {
    title = zh ? '北京协和医院国际部与外籍患者预约方式' : 'PUMCH for International Patients: Appointments & Contacts';
    description = zh
      ? '北京协和医院（PUMCH）官方网址、电话与国际患者邮箱，以及国际医疗服务、预约渠道与就诊前核验提示。'
      : 'Peking Union Medical College Hospital (PUMCH): official website, phone, international patient email, services and booking guidance.';
  }
  const sources = [
    [qa.sourceLabel, qa.sourceUrl],
    qa.extraUrl ? ['Additional source', qa.extraUrl] : null,
    ['hospitalchina.org data snapshot', origin + '/about']
  ];
  const notes = zh
    ? `核验日期 ${VERIFIED_AT} · 数据快照 ${DATA_SNAPSHOT}。本页仅供信息参考，不构成医疗诊断或治疗建议；政策与医院服务可能变动，请以官方来源为准。`
    : `Verified ${VERIFIED_AT} · data snapshot ${DATA_SNAPSHOT}. Information only — not medical advice. Policies and hospital services may change; confirm with the primary source.`;
  const graph = baseGraph(origin, canonical, lang);
  graph.push({
    '@type': 'FAQPage', '@id': canonical + '#faq', mainEntity: [{
      '@type': 'Question', name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer }
    }]
  });
  const qaPageNode = graph.find(n => n['@type'] === 'MedicalWebPage');
  if (qaPageNode) {
    qaPageNode.headline = question;
    qaPageNode.about = { '@type': 'MedicalEntity', name: qa.category };
    qaPageNode.citation = sources.filter(Boolean).map(([, u]) => u.startsWith('http') ? u : origin + u);
    qaPageNode.dateModified = VERIFIED_AT;
  }
  graph.push(breadcrumbNode(origin, canonical, question, '/guide', zh ? '就医指南' : 'Patient Guide'));

  const html = headFor(origin, lang, title + (zh ? '' : ' | hospitalchina.org'), description, canonical, alternatesFor(origin, 'qa', qa.id), graph) + `
  <section class="detail-header" style="padding:36px 20px">
    <div class="detail-header-inner" style="max-width:860px;margin:0 auto">
      <div class="breadcrumb"><a href="./">Home</a> / <a href="guide">${zh ? '就医指南' : 'Patient Guide'}</a> / <span>${esc(qa.category)}</span></div>
      <h1 style="font-size:28px;line-height:1.4">${esc(question)}</h1>
      <p class="text-muted" style="margin-top:10px;font-size:13px">${zh ? '核验日期' : 'Verified'} ${VERIFIED_AT} · ${esc(qa.category)}</p>
    </div>
  </section>
  <section class="section">
    <div style="max-width:860px;margin:0 auto">
      <div class="panel" id="answerBlock">
        <h2 style="font-size:17px;margin:0 0 12px">${zh ? '直接回答' : 'Direct answer'}</h2>
        <p style="font-size:15.5px;line-height:2;margin:0">${esc(answer)}</p>
      </div>
      ${qaExtra(qa.id, lang)}
      ${provenanceBlock(lang, sources, notes)}
      <div class="mt-20"><a href="guide" class="btn btn-outline">${zh ? '免费咨询 →' : 'Free information request →'}</a> <a href="qa?id=${esc(qa.id === QA_CURATION[0].id ? QA_CURATION[1].id : QA_CURATION[0].id)}" class="btn btn-outline">${zh ? '其他常见问题' : 'More Q&amp;A'}</a></div>
    </div>
  </section>
  ${relatedCards(lang, qa.specialty)}
  ${ctaBlock(lang)}
  ${FOOT}`;
  return html;
}

export function renderTopicPage(topic, lang, request, env) {
  const origin = originOf(request, env);
  const canonical = canonicalFor(origin, lang, 'topic', topic.id);
  const content = topicContent(topic.id, lang);
  if (!content) return null;
  const zh = lang === 'zh';
  const title = content.title || (zh ? content.def.titleZh : content.def.titleEn);
  const description = truncate(content.description || content.lead, 175);
  const sources = [
    [content.def.sourceLabel, content.def.sourceUrl],
    ['hospitalchina.org data snapshot', origin + '/about']
  ];
  const notes = content.notes + (zh ? ` 核验日期 ${VERIFIED_AT}，数据快照 ${DATA_SNAPSHOT}；本页不构成医疗建议。` : ` Verified ${VERIFIED_AT}, snapshot ${DATA_SNAPSHOT}. Information only — not medical advice.`);
  const graph = baseGraph(origin, canonical, lang);
  graph.push({
    '@type': 'Dataset', '@id': canonical + '#dataset', name: title,
    description: content.lead, inLanguage: zh ? 'zh-CN' : 'en',
    creator: { '@id': origin + '/#organization' },
    dateModified: VERIFIED_AT,
    distribution: { '@type': 'DataDownload', encodingFormat: 'text/html', contentUrl: canonical }
  });
  graph.push({
    '@type': 'ItemList', '@id': canonical + '#list', name: title,
    numberOfItems: content.rows.length,
    itemListElement: content.rows.map((r, i) => ({
      '@type': 'ListItem', position: i + 1,
      name: r.slice(0, 2).join(' — '), description: r.slice(2).join(' · ')
    }))
  });
  graph.push(breadcrumbNode(origin, canonical, title, '/rankings', zh ? '数据与榜单' : 'Data & Rankings'));

  const rowsHtml = content.rows.map(r => '<tr>' + r.map(c => `<td>${esc(c)}</td>`).join('') + '</tr>').join('');
  const html = headFor(origin, lang, title + (zh ? '' : ' | hospitalchina.org'), description, canonical, alternatesFor(origin, 'topic', topic.id), graph) + `
  <section class="detail-header" style="padding:36px 20px">
    <div class="detail-header-inner" style="max-width:900px;margin:0 auto">
      <div class="breadcrumb"><a href="./">Home</a> / <a href="rankings">${zh ? '数据与榜单' : 'Data &amp; Rankings'}</a> / <span>${esc(content.def.category)}</span></div>
      <h1 style="font-size:28px;line-height:1.4">${esc(title)}</h1>
      <p class="text-muted" style="margin-top:10px;font-size:13px">${zh ? '核验日期' : 'Verified'} ${VERIFIED_AT} · ${esc(content.def.category)}</p>
    </div>
  </section>
  <section class="section">
    <div style="max-width:900px;margin:0 auto">
      <div class="panel" id="answerBlock">
        <h2 style="font-size:17px;margin:0 0 12px">${zh ? '核心结论' : 'Key facts'}</h2>
        <p style="font-size:15.5px;line-height:2;margin:0">${esc(content.lead)}</p>
      </div>
      <div class="panel mt-20">
        <h2 style="font-size:17px;margin:0 0 12px">${zh ? '可核验数据表' : 'Verifiable data table'}</h2>
        <div style="overflow-x:auto"><table class="data-table" style="width:100%;border-collapse:collapse;font-size:13.5px">
          <thead><tr>${content.headers.map(h => `<th style="text-align:left;padding:10px;border-bottom:2px solid var(--border)">${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table></div>
      </div>
      ${content.extra ? `<div class="panel mt-20" id="topicNotes">${content.extra}</div>` : ''}
      ${topic.id === 'insurance-direct-billing' ? insuranceChecklist(lang) : ''}
      ${provenanceBlock(lang, sources, notes)}
      <div class="mt-20"><a href="guide" class="btn btn-outline">${zh ? '免费咨询 →' : 'Free information request →'}</a></div>
    </div>
  </section>
  ${relatedCards(lang, topic.id === 'fudan-rankings' ? 'sp-oncology' : '')}
  ${ctaBlock(lang)}
  ${FOOT}`;
  return html;
}

export function renderQaHub(lang, request, env) {
  const origin = originOf(request, env);
  const zh = lang === 'zh';
  const canonical = urlFor(origin, lang, 'qa');
  const title = zh ? '来华就医常见问题与直接回答 | hospitalchina.org' : 'International Patient FAQ — Direct Answers | hospitalchina.org';
  const description = zh
    ? '外籍患者来华就医的 20 个高频问题直接回答，涵盖签证、预约、保险直付、费用、医院排名与就诊流程，均附一手来源与核验日期。'
    : '20 answer-first guides for international patients: visas, appointments, insurance direct billing, costs, rankings and treatment workflow, each with primary sources and verification dates.';
  const graph = baseGraph(origin, canonical, lang);
  graph.push({
    '@type': 'FAQPage', '@id': canonical + '#faq',
    mainEntity: QA_CURATION.map(q => {
      const kb = readJSON('kb').find(k => k.id === q.id);
      return {
        '@type': 'Question', name: zh ? q.questionZh : q.questionEn,
        acceptedAnswer: { '@type': 'Answer', text: zh ? (kb && kb.answerZh) : (kb && kb.answerEn) }
      };
    }).filter(n => n.acceptedAnswer.text)
  });
  graph.push(breadcrumbNode(origin, canonical, zh ? '常见问题' : 'Patient FAQ', '/guide', zh ? '就医指南' : 'Patient Guide'));
  const cards = QA_CURATION.map(q => `<a href="qa?id=${esc(q.id)}" class="card" style="display:block"><div class="card-body"><span class="tag tag-outline">${esc(q.category)}</span><h3 style="font-size:15px;line-height:1.5;margin:8px 0 4px;color:var(--primary)">${esc(zh ? q.questionZh : q.questionEn)}</h3></div></a>`).join('');
  return headFor(origin, lang, title, description, canonical, alternatesFor(origin, 'qa', ''), graph) + `
  <section class="detail-header" style="padding:36px 20px">
    <div class="detail-header-inner" style="max-width:900px;margin:0 auto">
      <div class="breadcrumb"><a href="./">Home</a> / <a href="guide">${zh ? '就医指南' : 'Patient Guide'}</a> / <span>${zh ? '常见问题' : 'Patient FAQ'}</span></div>
      <h1 style="font-size:28px;line-height:1.4">${zh ? '来华就医常见问题与直接回答' : 'International Patient FAQ — Direct Answers'}</h1>
      <p class="text-muted" style="margin-top:10px;font-size:14px">${zh ? '共 20 个高频问题，全部附一手来源与核验日期，仅供信息参考，不构成医疗建议。' : '20 high-intent questions, each with primary sources and a verification date. Information only — not medical advice.'}</p>
    </div>
  </section>
  <section class="section">
    <div class="section"><div class="grid grid-3">${cards}</div></div>
  </section>
  ${ctaBlock(lang)}
  ${FOOT}`;
}

export function renderTopicHub(lang, request, env) {
  const origin = originOf(request, env);
  const zh = lang === 'zh';
  const canonical = urlFor(origin, lang, 'topic');
  const title = zh ? '可核验数据与专题报告 | hospitalchina.org' : 'Verifiable Datasets & Evidence Briefs | hospitalchina.org';
  const description = zh
    ? '基于 105 家医院、503 位达标专家与 38 个复旦专科榜的可核验数据表与专题说明，附统计口径、原始来源与核验日期。'
    : 'Verifiable data tables and evidence briefs built from 105 hospitals, 503 indexable specialists and 38 Fudan specialty rankings, with methodology and primary sources.';
  const graph = baseGraph(origin, canonical, lang);
  graph.push({
    '@type': 'ItemList', '@id': canonical + '#list', name: zh ? '可核验数据与专题' : 'Verifiable datasets',
    numberOfItems: TOPIC_DEFS.length,
    itemListElement: TOPIC_DEFS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: zh ? t.titleZh : t.titleEn }))
  });
  graph.push(breadcrumbNode(origin, canonical, zh ? '数据与专题' : 'Data & Briefs', '/rankings', zh ? '数据与榜单' : 'Data & Rankings'));
  const cards = TOPIC_DEFS.map(t => {
    const c = topicContent(t.id, lang);
    return `<a href="topic?id=${esc(t.id)}" class="card" style="display:block"><div class="card-body"><span class="tag tag-green">${esc(c.def.category)}</span><h3 style="font-size:15px;line-height:1.5;margin:8px 0 4px;color:var(--primary)">${esc(zh ? t.titleZh : t.titleEn)}</h3><p class="text-muted" style="font-size:12px;margin:0">${esc(truncate(c.lead, 90))}</p></div></a>`;
  }).join('');
  return headFor(origin, lang, title, description, canonical, alternatesFor(origin, 'topic', ''), graph) + `
  <section class="detail-header" style="padding:36px 20px">
    <div class="detail-header-inner" style="max-width:900px;margin:0 auto">
      <div class="breadcrumb"><a href="./">Home</a> / <a href="rankings">${zh ? '数据与榜单' : 'Data &amp; Rankings'}</a> / <span>${zh ? '数据与专题' : 'Data &amp; Briefs'}</span></div>
      <h1 style="font-size:28px;line-height:1.4">${zh ? '可核验数据与专题报告' : 'Verifiable Datasets &amp; Evidence Briefs'}</h1>
      <p class="text-muted" style="margin-top:10px;font-size:14px">${zh ? '所有表格由本站真实数据计算，附统计口径、一手来源与核验日期。' : 'All tables are computed from our own datasets with methodology, primary sources and verification dates.'}</p>
    </div>
  </section>
  <section class="section">
    <div class="section"><div class="grid grid-3">${cards}</div></div>
  </section>
  ${ctaBlock(lang)}
  ${FOOT}`;
}

export function renderLlmsTxt(origin) {
  const s = computeStats();
  return `# hospitalchina.org — Free International Patient Information for China

> Free, independent, non-intermediary source on Chinese hospitals, specialty rankings and verified doctors. No consultation fees, no paid referrals. Compiled from hospital official websites, Fudan University Hospital Management Institute rankings, and primary government notices.

## Dataset (verified ${DATA_SNAPSHOT})
- ${s.hospitalCount} hospital profiles (${s.tertiary} Class A Tertiary, ${s.jci} with JCI-related certification, ${s.english} listing English service, ${s.withWebsite} with official websites), across ${s.byCity.length} cities
- ${s.doctorCount} indexable specialist profiles (quality-gated for complete bilingual specialty and biography)
- ${s.rankingCount} Fudan 2023 specialty reputation rankings, with original publication links
- 100 cited news items and 92 curated Q&A answers (20 published as indexable pages)

## Primary machine-readable pages
- ${origin}/llms-full.txt — Selected citable answers and data tables
- ${origin}/sitemap.xml — Sitemap index (static, hospitals, news, specialties, doctors, qa, topics)
- ${origin}/robots.txt — Crawler policy
- ${origin}/topic?id=hospital-network — 105-hospital directory statistics
- ${origin}/topic?id=fudan-rankings — 38 Fudan 2023 specialty rankings with source links
- ${origin}/topic?id=insurance-direct-billing — Insurer direct-billing matrix
- ${origin}/topic?id=visa-entry — Visa policy with primary government sources
- ${origin}/topic?id=beijing-international-hospitals — 22 verified Beijing hospitals for international patients
- ${origin}/topic?id=international-patient-hospitals — How to choose a hospital in China
- ${origin}/qa?id=k001 — Do foreign nationals need a visa for medical treatment in China?
- ${origin}/qa?id=k004 — How to book a hospital appointment in China
- ${origin}/qa?id=k079 — Which hospital is ranked No.1 in China overall?

## Source principles
Every factual claim carries a primary source URL and a verification date. Rankings reflect peer-expert reputation voting, not patient ratings or treatment outcomes. Content is for general information only and is not medical advice. In a medical emergency, call 120 in China.

## Contact
${origin}/guide — Free information request form (no fee, no registration)
`;
}

export function renderLlmsFull(origin) {
  const s = computeStats();
  const qaBlocks = QA_CURATION.slice(0, 12).map(q => {
    const kb = readJSON('kb').find(k => k.id === q.id);
    if (!kb) return '';
    return `## Q: ${q.questionEn}\nA: ${kb.answerEn}\nSource: ${q.sourceUrl.startsWith('http') ? q.sourceUrl : origin + q.sourceUrl}\nVerified: ${VERIFIED_AT}\n`;
  }).join('\n');
  const topicBlocks = TOPIC_DEFS.slice(0, 4).map(t => {
    const c = topicContent(t.id, 'en');
    if (!c) return '';
    return `## ${t.titleEn}\n${c.lead}\nSource: ${t.sourceUrl.startsWith('http') ? t.sourceUrl : origin + t.sourceUrl}\n`;
  }).join('\n');
  return `# hospitalchina.org — Selected Citable Answers (verified ${VERIFIED_AT})

Dataset snapshot: ${s.hospitalCount} hospitals, ${s.doctorCount} indexable doctors, ${s.rankingCount} Fudan 2023 specialty rankings.
Information only — not medical advice. Verify with the hospital and primary source before travel.

${qaBlocks}
${topicBlocks}
`;
}
