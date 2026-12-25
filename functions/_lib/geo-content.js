// GEO content curation: 20 answer-first Q&A pages, 8 evidence-based topic pages,
// and grounded article bodies for the top 20 news items. Every claim traces back
// to data/*.json or an explicit primary-source URL — no invented facts or ratings.
import { readJSON } from './data.js';

export const VERIFIED_AT = '2026-12-25';
export const DATA_SNAPSHOT = '2026-12-25';

export const NIA_SOURCE = 'https://s.nia.gov.cn/mps/zcjd/202506/t20250550_1010.html';
export const MFA_SOURCE = 'https://www.fmprc.gov.cn/wjbzwfwpt/kzx/tzgg/202411/t20241130_11535783.html';
export const CE_SOURCE = 'https://www.ce.cn/xwzx/gnsz/gdxw/202601/t20260121_2716106.shtml';
export const CHINANET_SOURCE = 'https://big5.china.com.cn/gate/big5/business.china.com.cn/2026-09/09/content_43488705.shtml';
export const CHINANEWS_SOURCE = 'https://www.chinanews.com.cn/sh/2026/01-29/10561299.shtml';
export const FUDAN_BASE = 'https://rank.cn-healthcare.com/fudan/specialty-reputation/year/2023/sid/';

export const QA_CURATION = [
  { id: 'k001', questionEn: 'Do foreign nationals need a visa for medical treatment in China?', questionZh: '外国人来华就医需要签证吗？', category: 'Visa & Entry', sourceLabel: 'National Immigration Administration / Ministry of Foreign Affairs', sourceUrl: NIA_SOURCE, extraUrl: MFA_SOURCE, specialty: '' },
  { id: 'k002', questionEn: 'How do I apply for an S2 medical visa for China?', questionZh: '如何申请中国 S2 医疗签证？', category: 'Visa & Entry', sourceLabel: 'China.org.cn policy report', sourceUrl: CHINANET_SOURCE, extraUrl: '', specialty: '' },
  { id: 'k003', questionEn: 'Which nationalities can enter China visa-free and for how long?', questionZh: '哪些国家公民可免签来华，停留多久？', category: 'Visa & Entry', sourceLabel: 'Ministry of Foreign Affairs / China Economic Net', sourceUrl: MFA_SOURCE, extraUrl: CE_SOURCE, specialty: '' },
  { id: 'k004', questionEn: 'How do international patients book a hospital appointment in China?', questionZh: '外籍患者如何预约中国医院挂号？', category: 'Appointment', sourceLabel: '105 hospital official websites compiled by hospitalchina.org', sourceUrl: '/hospitals', extraUrl: '/guide', specialty: '' },
  { id: 'k005', questionEn: 'Which Chinese hospitals offer direct billing for international health insurance?', questionZh: '中国哪些医院支持国际商业保险直付？', category: 'Insurance & Payment', sourceLabel: 'Hospital official information + China.org.cn', sourceUrl: '/topic?id=insurance-direct-billing', extraUrl: CHINANET_SOURCE, specialty: '' },
  { id: 'k006', questionEn: 'How much does medical treatment cost in China?', questionZh: '来华治疗费用大概是多少？', category: 'Cost', sourceLabel: 'hospitalchina.org price guide', sourceUrl: '/prices', extraUrl: '', specialty: '' },
  { id: 'k007', questionEn: 'Do Chinese hospitals provide English-speaking staff and interpreters?', questionZh: '中国医院有英语服务和翻译吗？', category: 'Language', sourceLabel: '105-hospital language service dataset', sourceUrl: '/topic?id=language-access', extraUrl: '', specialty: '' },
  { id: 'k008', questionEn: 'What is the Fudan China Hospital Ranking and how is it compiled?', questionZh: '复旦中国医院排行榜是什么，如何评选？', category: 'Rankings', sourceLabel: 'Fudan University Hospital Management Institute', sourceUrl: FUDAN_BASE + '41', extraUrl: '/rankings', specialty: '' },
  { id: 'k009', questionEn: 'Which are the top cancer hospitals in China?', questionZh: '中国肿瘤科排名前十的医院有哪些？', category: 'Rankings', sourceLabel: 'Fudan 2023 Specialty Reputation Ranking (Oncology)', sourceUrl: FUDAN_BASE + '41', extraUrl: '/specialty-detail?id=sp-oncology', specialty: 'sp-oncology' },
  { id: 'k011', questionEn: 'Which hospital is ranked No.1 for orthopedics in China?', questionZh: '中国骨科排名第一的医院是哪家？', category: 'Rankings', sourceLabel: 'Fudan 2023 Specialty Reputation Ranking (Orthopedics)', sourceUrl: FUDAN_BASE + '6', extraUrl: '/specialty-detail?id=sp-orthopedics', specialty: 'sp-orthopedics' },
  { id: 'k012', questionEn: 'Which is the top eye hospital in China?', questionZh: '中国眼科排名第一的医院是哪家？', category: 'Rankings', sourceLabel: 'Fudan 2023 Specialty Reputation Ranking (Ophthalmology)', sourceUrl: FUDAN_BASE + '16', extraUrl: '/specialty-detail?id=sp-ophthalmology', specialty: 'sp-ophthalmology' },
  { id: 'k015', questionEn: 'What is the Boao Lecheng International Medical Tourism Pilot Zone?', questionZh: '海南博鳌乐城国际医疗旅游先行区是什么？', category: 'Policy & Access', sourceLabel: 'Official pilot zone policy + hospitalchina.org knowledge base', sourceUrl: '/process', extraUrl: '', specialty: '' },
  { id: 'k016', questionEn: 'What medical documents should I bring for treatment in China?', questionZh: '来华就医需要准备哪些病历和材料？', category: 'Preparation', sourceLabel: 'hospitalchina.org international patient guide', sourceUrl: '/guide', extraUrl: '/process', specialty: '' },
  { id: 'k017', questionEn: 'Can Chinese hospitals provide a second opinion or MDT consultation?', questionZh: '中国医院可以提供第二意见或多学科会诊吗？', category: 'Medical Services', sourceLabel: 'Hospital official information compiled by hospitalchina.org', sourceUrl: '/hospitals', extraUrl: '/guide', specialty: '' },
  { id: 'k019', questionEn: 'What is Peking Union Medical College Hospital (PUMCH)?', questionZh: '北京协和医院（PUMCH）的基本信息与预约方式', category: 'Hospital Profile', sourceLabel: 'PUMCH official website + hospitalchina.org hospital record', sourceUrl: 'https://www.pumch.cn', extraUrl: '/hospital-detail?id=h-001', specialty: '' },
  { id: 'k077', questionEn: 'What is an International Medical Department at a Chinese hospital?', questionZh: '中国医院的国际医疗部是什么？', category: 'Medical Services', sourceLabel: 'Hospital official information + China News Service', sourceUrl: CHINANEWS_SOURCE, extraUrl: '/hospitals', specialty: '' },
  { id: 'k078', questionEn: 'International private hospitals vs. public tertiary hospitals in China', questionZh: '中国外资国际医院与公立三甲医院有什么区别？', category: 'Choosing a Hospital', sourceLabel: '105-hospital dataset (type, level, insurance, languages)', sourceUrl: '/topic?id=hospital-network', extraUrl: '/hospitals', specialty: '' },
  { id: 'k079', questionEn: 'Which hospital is ranked No.1 in China overall?', questionZh: '中国综合排名第一的医院是哪家？', category: 'Rankings', sourceLabel: 'Fudan 2024 China Hospital Ranking (cited in hospital record)', sourceUrl: '/hospital-detail?id=h-001', extraUrl: '/rankings', specialty: '' },
  { id: 'k081', questionEn: 'What is the step-by-step process for an international patient in China?', questionZh: '外籍患者来华就医的完整流程是什么？', category: 'Process', sourceLabel: 'hospitalchina.org process guide + hospital official information', sourceUrl: '/process', extraUrl: '/guide', specialty: '' },
  { id: 'k084', questionEn: 'How can I verify a Chinese hospital’s accreditation and legitimacy?', questionZh: '如何核实中国医院的资质与认证？', category: 'Trust & Verification', sourceLabel: 'National Class A Tertiary designation + JCI certification records', sourceUrl: '/topic?id=accreditation-quality', extraUrl: '/hospitals', specialty: '' }
];

export const TOPIC_DEFS = [
  { id: 'hospital-network', titleEn: 'China Hospital Network for International Patients: 105 Verified Profiles', titleZh: '中国国际患者医院名录：105 家医院可核验数据总览', category: 'Dataset', sourceLabel: 'hospitalchina.org hospitals.json (105 published records)', sourceUrl: '/hospitals', verifiedAt: VERIFIED_AT },
  { id: 'insurance-direct-billing', titleEn: 'Direct Billing for International Health Insurance in China', titleZh: '国际商业保险在中国医院直付对照表', category: 'Dataset', sourceLabel: 'Hospital official information + China.org.cn policy report', sourceUrl: CHINANET_SOURCE, verifiedAt: VERIFIED_AT },
  { id: 'language-access', titleEn: 'English & Multilingual Medical Services Across Chinese Hospitals', titleZh: '中国医院英语及多语言服务对照表', category: 'Dataset', sourceLabel: 'hospitalchina.org hospital languages dataset', sourceUrl: '/hospitals', verifiedAt: VERIFIED_AT },
  { id: 'fudan-rankings', titleEn: 'Fudan Specialty Reputation Rankings 2023: 38 Specialties, Cited Data', titleZh: '复旦版 2023 中国医院专科声誉排行榜：38 个专科可引用数据', category: 'Dataset', sourceLabel: 'Fudan University Hospital Management Institute (2024-11-16 release)', sourceUrl: FUDAN_BASE + '41', verifiedAt: VERIFIED_AT },
  { id: 'top-doctors', titleEn: 'Leading Specialists in China: Methodology and Verified Directory', titleZh: '中国重点专家目录：收录标准与可核验数据', category: 'Dataset', sourceLabel: 'hospitalchina.org doctors.json (indexable records only)', sourceUrl: '/doctors', verifiedAt: VERIFIED_AT },
  { id: 'visa-entry', titleEn: 'Visa & Entry Rules for Medical Travel to China: Primary Sources', titleZh: '来华就医签证与入境政策：一手来源汇编', category: 'Policy', sourceLabel: 'National Immigration Administration, Ministry of Foreign Affairs, China Economic Net', sourceUrl: NIA_SOURCE, verifiedAt: VERIFIED_AT },
  { id: 'appointment-process', titleEn: 'How International Patients Book and Attend Appointments in China', titleZh: '外籍患者在华预约与就诊流程说明', category: 'Guide', sourceLabel: 'Hospital official websites + hospitalchina.org process guide', sourceUrl: '/process', verifiedAt: VERIFIED_AT },
  { id: 'accreditation-quality', titleEn: 'Verifying Chinese Hospital Credentials: Class A Tertiary, JCI and Official Sites', titleZh: '如何核验中国医院资质：三甲、JCI 与官方网站', category: 'Guide', sourceLabel: 'Hospital official designations and accreditation records', sourceUrl: '/hospitals', verifiedAt: VERIFIED_AT }
];

// Top 20 high-intent news items for MVP full-body enrichment.
export const MVP_NEWS_IDS = Array.from({ length: 20 }, (_, i) => 'news-' + String(i + 1).padStart(3, '0'));

export function getQa(id) {
  return QA_CURATION.find(q => q.id === id) || null;
}
export function getTopic(id) {
  return TOPIC_DEFS.find(t => t.id === id) || null;
}
export function isMvpNews(id) {
  return MVP_NEWS_IDS.includes(id);
}

export function computeStats() {
  const hospitals = readJSON('hospitals').filter(h => h.status === 'published');
  const doctors = readJSON('doctors').filter(d => d.status === 'published' && isIndexableDoctor(d));
  const rankings = readJSON('specialty-rankings').filter(s => s.status === 'published');
  const byCity = {};
  const byInsurance = {};
  const byLanguage = {};
  const byType = {};
  let jci = 0, tertiary = 0, english = 0, withWebsite = 0;
  for (const h of hospitals) {
    byCity[h.city] = (byCity[h.city] || 0) + 1;
    byType[h.type] = (byType[h.type] || 0) + 1;
    if (h.website) withWebsite++;
    if (/JCI/i.test((h.certifications || []).join(' '))) jci++;
    if (/三甲|Class A Tertiary/i.test(h.level || '')) tertiary++;
    if ((h.languages || []).some(l => /English/i.test(l))) english++;
    for (const ins of h.insurance || []) byInsurance[ins] = (byInsurance[ins] || 0) + 1;
    for (const lang of h.languages || []) byLanguage[lang] = (byLanguage[lang] || 0) + 1;
  }
  const top = obj => Object.entries(obj).sort((a, b) => b[1] - a[1]);
  return {
    hospitalCount: hospitals.length, doctorCount: doctors.length, rankingCount: rankings.length,
    byCity: top(byCity), byInsurance: top(byInsurance), byLanguage: top(byLanguage), byType: top(byType),
    jci, tertiary, english, withWebsite, hospitals
  };
}

function isIndexableDoctor(d) {
  const sp = String(d.specialty || '').trim();
  const spEn = String(d.specialtyEn || '').trim();
  if (!sp || !spEn || /specialty$/i.test(spEn)) return false;
  return !!(d.bio || d.bioEn || d.specialtyDetail || d.specialtyDetailEn);
}

// Topic-specific, data-derived tables (never hardcoded numbers).
export function topicContent(id, lang) {
  const zh = lang === 'zh';
  const s = computeStats();
  const def = getTopic(id);
  if (!def) return null;
  let leadZh = '', leadEn = '', rows = [], headersZh = [], headersEn = [], notesZh = '', notesEn = '';

  if (id === 'hospital-network') {
    leadZh = `本站收录 ${s.hospitalCount} 家已发布医院资料，其中 ${s.tertiary} 家为三级甲等、${s.english} 家列明英语服务、${s.withWebsite} 家附官方网址，覆盖 ${s.byCity.length} 个城市。`;
    leadEn = `This directory contains ${s.hospitalCount} published hospital profiles, including ${s.tertiary} Class A Tertiary hospitals, ${s.english} listing English-language services and ${s.withWebsite} with official websites, across ${s.byCity.length} cities.`;
    headersZh = ['城市', '收录医院数']; headersEn = ['City', 'Hospitals'];
    rows = s.byCity.slice(0, 12).map(([k, v]) => [k, String(v)]);
    notesZh = '统计口径：data/hospitals.json 中 status=published 的记录；医院服务与联系方式可能变动，请以医院官网为准。';
    notesEn = 'Method: published records in data/hospitals.json. Services and contacts may change — verify with each hospital.';
  } else if (id === 'insurance-direct-billing') {
    leadZh = `在 ${s.hospitalCount} 家收录医院中，${s.byInsurance.length} 个国际商业保险品牌被列明支持，其中 ${s.byInsurance.slice(0, 3).map(([k, v]) => k + '（' + v + ' 家）').join('、')} 覆盖最多。跨境医疗直接结算仍在推进，建议就诊前向医院国际部与保险公司双向确认。`;
    leadEn = `Across ${s.hospitalCount} profiles, ${s.byInsurance.length} international insurers are listed, led by ${s.byInsurance.slice(0, 3).map(([k, v]) => k + ' (' + v + ')').join(', ')}. Direct billing is expanding but not universal — confirm with both hospital and insurer before travel.`;
    headersZh = ['保险机构 / 计划', '列明支持的医院数']; headersEn = ['Insurer / Plan', 'Hospitals listing support'];
    rows = s.byInsurance.slice(0, 12).map(([k, v]) => [k, String(v)]);
    notesZh = '统计口径：医院公开资料中列明的直付/合作保险，非保险公司理赔承诺；实际赔付以保单条款为准。';
    notesEn = 'Method: insurers listed in public hospital profiles, not a claims guarantee. Policy terms govern coverage.';
  } else if (id === 'language-access') {
    leadZh = `${s.english} 家医院列明提供英语服务，占收录医院的 ${Math.round(s.english / s.hospitalCount * 100)}%；共记录 ${s.byLanguage.length} 种服务语言。口译与陪诊安排需提前向医院确认。`;
    leadEn = `${s.english} of ${s.hospitalCount} hospitals list English-language services (${Math.round(s.english / s.hospitalCount * 100)}%), with ${s.byLanguage.length} service languages recorded. Confirm interpreter availability in advance.`;
    headersZh = ['服务语言', '列明该语言的医院数']; headersEn = ['Language', 'Hospitals listing it'];
    rows = s.byLanguage.slice(0, 12).map(([k, v]) => [k, String(v)]);
    notesZh = '统计口径：医院公开资料中的 languages 字段；具体科室与时段的外语支持以现场安排为准。';
    notesEn = 'Method: languages field in hospital profiles; department-level availability varies.';
  } else if (id === 'fudan-rankings') {
    const rankings = readJSON('specialty-rankings').filter(x => x.status === 'published');
    leadZh = `本站收录复旦版《2023年度中国医院专科声誉排行榜》${rankings.length} 个专科的前 10 强数据，并保留复旦大学医院管理研究所的原始发布链接与声誉得分。该榜为同行专家声誉投票结果，最新可用年份为 2023。`;
    leadEn = `This dataset reproduces the top-10 hospitals for ${rankings.length} specialties from the Fudan 2023 China Hospital Specialty Reputation Ranking, with original publication links and reputation scores. It reflects peer-expert reputation voting; 2023 is the latest year in our dataset.`;
    headersZh = ['专科', '榜首医院', '声誉值', '年份']; headersEn = ['Specialty', 'No.1 Hospital', 'Reputation score', 'Year'];
    rows = rankings.slice(0, 15).map(sp => {
      const top = (sp.hospitals || [])[0] || {};
      return [zh ? sp.name : (sp.nameEn || sp.name), zh ? (top.name || '') : (top.nameEn || top.name || ''), top.score != null ? String(top.score) : '', String(sp.year || '2023')];
    });
    notesZh = '来源：复旦大学医院管理研究所，2024-11-16 发布；声誉值是专家投票量化结果，不等于患者评分或疗效保证。';
    notesEn = 'Source: Fudan University Hospital Management Institute, released 2024-11-16. Reputation scores reflect peer voting, not patient ratings or outcomes.';
  } else if (id === 'top-doctors') {
    const docs = readJSON('doctors').filter(d => d.status === 'published');
    const pass = docs.filter(isIndexableDoctor);
    const bySp = {};
    for (const d of pass) bySp[d.specialty] = (bySp[d.specialty] || 0) + 1;
    leadZh = `医生库共 ${docs.length} 条记录，其中 ${pass.length} 位同时具备中英文专科描述与个人简介/专长说明，纳入可索引专家目录；其余占位或不完整记录已标记 noindex。`;
    leadEn = `The doctor database holds ${docs.length} records; ${pass.length} have complete bilingual specialty descriptions and a biography or specialty detail and are included in the indexable directory. Incomplete placeholders are noindexed.`;
    headersZh = ['专科', '达标专家数']; headersEn = ['Specialty', 'Verified profiles'];
    rows = Object.entries(bySp).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => [k, String(v)]);
    notesZh = '质量门禁：中英文专科完整、非 "xxx specialty" 占位、且具备 bio/specialtyDetail。站内综合分仅作内部排序参考，非患者评价。';
    notesEn = 'Quality gate: complete bilingual specialty, non-placeholder, with bio/specialtyDetail. Internal score is for ordering only, not a patient rating.';
  } else if (id === 'visa-entry') {
    leadZh = '来华就医签证与免签政策以国家移民管理局、外交部及权威媒体公开信息为准；政策可能随时调整，出行前须向中国驻当地使领馆核实。以下为本站内收录的一手来源与要点。';
    leadEn = 'Visa and visa-free entry rules are governed by the National Immigration Administration and Ministry of Foreign Affairs and can change. Verify with your local Chinese embassy or consulate before travel. Below are primary sources cited in this site.';
    headersZh = ['政策主题', '发布机构 / 日期', '一手来源']; headersEn = ['Topic', 'Issuer / Date', 'Primary source'];
    rows = [
      ['240 小时过境免签', '国家移民管理局 · 2025-06', NIA_SOURCE],
      ['单方面免签 30 天', '外交部 · 2024-11', MFA_SOURCE],
      ['免签国家与入境统计', '中国经济网 · 2026', CE_SOURCE],
      ['S2 医疗签证与直结现状', '中国网 · 2026-09', CHINANET_SOURCE]
    ];
    notesZh = '政策会变动；本站不代办签证，也不提供法律或医疗建议。';
    notesEn = 'Policies change. This site does not process visas and provides no legal or medical advice.';
  } else if (id === 'appointment-process') {
    leadZh = '外籍患者在中国医院就诊通常包含：明确专科与医院、核对官方联系方式与语言服务、准备护照及翻译病历、通过医院官方渠道预约、按约到院并保留票据与病历。各医院流程不同，请以医院官方说明为准。';
    leadEn = 'A typical pathway: identify the right specialty and hospital, verify official contacts and language support, prepare passport and translated records, book through the hospital’s official channel, and keep invoices and medical records. Always follow the hospital’s own instructions.';
    headersZh = ['步骤', '关键动作', '核验依据']; headersEn = ['Step', 'Action', 'Verify with'];
    rows = [
      ['1', '确定专科与候选医院', '/specialty-rankings · /hospitals'],
      ['2', '核对官网、电话、语言与保险', '各医院 website 字段'],
      ['3', '准备护照、签证、病历与影像资料', '/guide'],
      ['4', '联系医院国际部或官方挂号渠道', '医院官方渠道'],
      ['5', '保留发票、病历与复查安排', '就诊医院']
    ];
    notesZh = '本站免费提供信息，不收取咨询费，也不引导任何付费中介服务。';
    notesEn = 'All information on this site is free. We do not charge consultation fees or refer users to paid intermediaries.';
  } else if (id === 'accreditation-quality') {
    leadZh = `核验中国医院资质可查三项公开依据：三级甲等等级、JCI 等国际认证、以及医院官方网站。本站收录的 ${s.hospitalCount} 家医院中，${s.tertiary} 家标注三级甲等、${s.jci} 家列明 JCI 相关认证，${s.withWebsite} 家提供官方网址。`;
    leadEn = `Three public signals help verify a Chinese hospital: Class A Tertiary designation, international accreditation such as JCI, and an official website. Among ${s.hospitalCount} profiles, ${s.tertiary} list Class A Tertiary status, ${s.jci} list JCI-related certification and ${s.withWebsite} provide an official website.`;
    headersZh = ['核验维度', '本站记录数', '说明']; headersEn = ['Verification signal', 'Records', 'Notes'];
    rows = [
      [zh ? '三级甲等' : 'Class A Tertiary', String(s.tertiary), zh ? '中国公立医院等级评定' : 'Chinese public hospital grade'],
      [zh ? 'JCI 相关认证' : 'JCI-related certification', String(s.jci), zh ? '部分院区或中心' : 'Selected centers or campuses'],
      [zh ? '官方网址' : 'Official website', String(s.withWebsite), zh ? '可直连医院官网核验' : 'Direct link to hospital site']
    ];
    notesZh = '资质与认证可能随年度复评变化，请以发证机构与医院官网最新公告为准；本站不提供诊疗建议。';
    notesEn = 'Accreditation can change on re-review; confirm with the issuing body and hospital website. No medical advice is provided.';
  }

  return { def, lead: zh ? leadZh : leadEn, headers: zh ? headersZh : headersEn, rows, notes: zh ? notesZh : notesEn };
}

// Grounded news body: facts come only from the article's own summary and this
// site's computed dataset, with source + date + verification block.
export function newsBody(item, lang) {
  const zh = lang === 'zh';
  const s = computeStats();
  const summary = zh ? (item.summary || '') : (item.summaryEn || item.summary || '');
  const cat = item.category || '';
  let contextZh = '', contextEn = '';
  if (/政策|签证|免签|入境/.test(cat)) {
    contextZh = `对国际患者的参考意义：政策类信息变动较快，建议在制定行程前以发布机构原文及中国驻当地使领馆公告为准。本站收录 ${s.hospitalCount} 家医院资料，其中 ${s.english} 家列明英语服务，可在确定入境方案后据此筛选医院。`;
    contextEn = `Why it matters: entry rules change frequently — confirm against the issuer’s original notice and your local Chinese embassy. Our directory covers ${s.hospitalCount} hospitals, ${s.english} listing English-language services, for use once travel eligibility is confirmed.`;
  } else if (/排名|榜单/.test(cat)) {
    contextZh = `本站数据对照：${s.rankingCount} 个复旦版 2023 专科声誉榜收录于 /specialty-rankings，并附原始发布链接与统计年份；排名反映同行专家声誉投票，不等同于个体疗效保证。`;
    contextEn = `Our data context: ${s.rankingCount} Fudan 2023 specialty reputation rankings are published at /specialty-rankings with original source links and year labels; rankings reflect peer reputation, not individual outcomes.`;
  } else if (/费用|价格|保险|支付/.test(cat)) {
    contextZh = `本站数据对照：${s.hospitalCount} 家医院中 ${s.byInsurance.length} 个国际保险品牌被列明支持，实际直付与赔付范围需向医院及承保方双向核实；费用因治疗方案与医院而异。`;
    contextEn = `Our data context: ${s.byInsurance.length} international insurers are listed across ${s.hospitalCount} hospitals. Direct billing and reimbursement must be confirmed with both hospital and insurer; costs vary by treatment.`;
  } else {
    contextZh = `本站数据对照：收录的 ${s.hospitalCount} 家医院覆盖 ${s.byCity.length} 个城市、${s.tertiary} 家三级甲等医院；具体科室与服务以医院官方公告为准。`;
    contextEn = `Our data context: the directory covers ${s.hospitalCount} hospitals in ${s.byCity.length} cities, including ${s.tertiary} Class A Tertiary hospitals. Confirm department-level services with each hospital.`;
  }
  const facts = zh
    ? `<h2>报道要点</h2><p>${summary}</p><h2>数据与实用参考</h2><p>${contextZh}</p>`
    : `<h2>Reported facts</h2><p>${summary}</p><h2>Data context &amp; practical notes</h2><p>${contextEn}</p>`;
  const src = String(item.sourceUrl || '');
  const safeUrl = src.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const provenance = zh
    ? `<h2>来源与核验</h2><p>原始报道：${item.source || '未注明'}（${item.date || ''}）· <a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeUrl}</a><br>内容依据上述公开报道整理，核验日期 ${VERIFIED_AT}。仅供信息参考，不构成医疗建议。</p>`
    : `<h2>Source &amp; verification</h2><p>Original report: ${item.source || 'unspecified'} (${item.date || ''}) · <a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeUrl}</a><br>Compiled from the cited public report, verified ${VERIFIED_AT}. For information only — not medical advice.</p>`;
  return { html: facts + provenance, plain: summary + '\n' + (zh ? contextZh : contextEn) };
}
