// GEO content curation: 20 answer-first Q&A pages, 8 evidence-based topic pages,
// and grounded article bodies for the top 20 news items. Every claim traces back
// to data/*.json or an explicit primary-source URL — no invented facts or ratings.
import { readJSON } from './data.js';

export const VERIFIED_AT = '2026-12-25';
export const DATA_SNAPSHOT = '2026-12-25';

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

export const NIA_SOURCE = 'https://s.nia.gov.cn/mps/zcjd/202506/t20250550_1010.html';
export const MFA_SOURCE = 'https://www.fmprc.gov.cn/wjbzwfwpt/kzx/tzgg/202411/t20241130_11535783.html';
export const CE_SOURCE = 'https://www.ce.cn/xwzx/gnsz/gdxw/202601/t20260121_2716106.shtml';
export const CHINANET_SOURCE = 'https://big5.china.com.cn/gate/big5/business.china.com.cn/2026-09/09/content_43488705.shtml';
export const CHINANEWS_SOURCE = 'https://www.chinanews.com.cn/sh/2026/01-29/10561299.shtml';
export const FUDAN_BASE = 'https://rank.cn-healthcare.com/fudan/specialty-reputation/year/2023/sid/';
export const FUDAN_GENERAL_2024 = 'https://rank.cn-healthcare.com/fudan/national-general/year/2024';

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
  { id: 'k084', questionEn: 'How can I verify a Chinese hospital’s accreditation and legitimacy?', questionZh: '如何核实中国医院的资质与认证？', category: 'Trust & Verification', sourceLabel: 'National Class A Tertiary designation + JCI certification records', sourceUrl: '/topic?id=accreditation-quality', extraUrl: '/hospitals', specialty: '' },
  { id: 'k061', questionEn: 'What documents do I need for Chinese medical insurance reimbursement?', questionZh: '中国医疗保险公司理赔需要哪些材料？', category: 'Insurance & Payment', sourceLabel: 'International patient reimbursement guidance', sourceUrl: '/topic?id=insurance-direct-billing', extraUrl: CHINANET_SOURCE, specialty: '' },
  { id: 'k065', questionEn: 'Can foreign patients use China’s public medical insurance?', questionZh: '外籍患者可以使用中国医保吗？', category: 'Insurance & Payment', sourceLabel: 'Public insurance eligibility rules + hospital official information', sourceUrl: '/topic?id=insurance-direct-billing', extraUrl: '/hospitals', specialty: '' },
  { id: 'k038', questionEn: 'What payment methods do Chinese hospitals accept?', questionZh: '中国医院支持哪些付款方式？', category: 'Cost', sourceLabel: 'Hospital official information compiled by hospitalchina.org', sourceUrl: '/prices', extraUrl: '/guide', specialty: '' }
];

export const TOPIC_DEFS = [
  { id: 'hospital-network', titleEn: 'China Hospital Network for International Patients: 105 Verified Profiles', titleZh: '中国国际患者医院名录：105 家医院可核验数据总览', category: 'Dataset', sourceLabel: 'hospitalchina.org hospitals.json (105 published records)', sourceUrl: '/hospitals', verifiedAt: VERIFIED_AT },
  { id: 'insurance-direct-billing', titleEn: 'Direct Billing for International Health Insurance in China', titleZh: '国际商业保险在中国医院直付对照表', category: 'Dataset', sourceLabel: 'Hospital official information + China.org.cn policy report', sourceUrl: CHINANET_SOURCE, verifiedAt: VERIFIED_AT },
  { id: 'language-access', titleEn: 'English & Multilingual Medical Services Across Chinese Hospitals', titleZh: '中国医院英语及多语言服务对照表', category: 'Dataset', sourceLabel: 'hospitalchina.org hospital languages dataset', sourceUrl: '/hospitals', verifiedAt: VERIFIED_AT },
  { id: 'fudan-rankings', titleEn: 'Fudan Specialty Reputation Rankings 2023: 38 Specialties, Cited Data', titleZh: '复旦版 2023 中国医院专科声誉排行榜：38 个专科可引用数据', category: 'Dataset', sourceLabel: 'Fudan University Hospital Management Institute (2024-11-16 release)', sourceUrl: FUDAN_BASE + '41', verifiedAt: VERIFIED_AT },
  { id: 'top-doctors', titleEn: 'Leading Specialists in China: Methodology and Verified Directory', titleZh: '中国重点专家目录：收录标准与可核验数据', category: 'Dataset', sourceLabel: 'hospitalchina.org doctors.json (indexable records only)', sourceUrl: '/doctors', verifiedAt: VERIFIED_AT },
  { id: 'visa-entry', titleEn: 'Visa & Entry Rules for Medical Travel to China: Primary Sources', titleZh: '来华就医签证与入境政策：一手来源汇编', category: 'Policy', sourceLabel: 'National Immigration Administration, Ministry of Foreign Affairs, China Economic Net', sourceUrl: NIA_SOURCE, verifiedAt: VERIFIED_AT },
  { id: 'appointment-process', titleEn: 'How International Patients Book and Attend Appointments in China', titleZh: '外籍患者在华预约与就诊流程说明', category: 'Guide', sourceLabel: 'Hospital official websites + hospitalchina.org process guide', sourceUrl: '/process', verifiedAt: VERIFIED_AT },
  { id: 'accreditation-quality', titleEn: 'Verifying Chinese Hospital Credentials: Class A Tertiary, JCI and Official Sites', titleZh: '如何核验中国医院资质：三甲、JCI 与官方网站', category: 'Guide', sourceLabel: 'Hospital official designations and accreditation records', sourceUrl: '/hospitals', verifiedAt: VERIFIED_AT },
  { id: 'beijing-international-hospitals', titleEn: 'Best Hospitals in Beijing for International Patients: 22 Verified Profiles', titleZh: '北京适合外籍患者的医院：22 家可核验资料对照', category: 'City Guide', sourceLabel: '22 Beijing hospital official profiles compiled by hospitalchina.org', sourceUrl: '/hospitals', verifiedAt: VERIFIED_AT },
  { id: 'international-patient-hospitals', titleEn: 'China Hospitals for Foreigners: How to Choose & Where to Start', titleZh: '外国患者如何选择中国医院：类型、资质与就诊路径', category: 'Guide', sourceLabel: '105 hospital official profiles + Fudan rankings', sourceUrl: '/hospitals', verifiedAt: VERIFIED_AT },
  { id: 'shanghai-international-hospitals', titleEn: 'Best Hospitals in Shanghai for International Patients: 21 Verified Profiles', titleZh: '上海适合外籍患者的医院：21 家可核验资料对照', category: 'City Guide', sourceLabel: '21 Shanghai hospital official profiles compiled by hospitalchina.org', sourceUrl: '/hospitals', verifiedAt: VERIFIED_AT },
  { id: 'cancer-hospitals-china', titleEn: 'Best Cancer Hospitals in China: Fudan 2023 Ranking & Profiles', titleZh: '中国肿瘤医院排名前十：复旦2023榜单与医院资料', category: 'Specialty Guide', sourceLabel: 'Fudan 2023 Specialty Reputation Ranking (Oncology) + hospital profiles', sourceUrl: FUDAN_BASE + '41', verifiedAt: VERIFIED_AT },
  { id: 'shanghai-international-medical-tourism', titleEn: 'Shanghai International Medical Tourism Pilot: Verified Public Hospitals', titleZh: '上海高水平公立医院国际医疗旅游试点：可核验信息', category: 'Policy & Access', sourceLabel: 'China News Service (2026-01) + hospital official profiles', sourceUrl: CHINANEWS_SOURCE, verifiedAt: VERIFIED_AT },
  { id: 'guangzhou-international-hospitals', titleEn: 'Best Hospitals in Guangzhou for International Patients: 10 Verified Profiles', titleZh: '广州适合外籍患者的医院：10 家可核验资料对照', category: 'City Guide', sourceLabel: '10 Guangzhou hospital official profiles compiled by hospitalchina.org', sourceUrl: '/hospitals', verifiedAt: VERIFIED_AT },
  { id: 'chengdu-international-hospitals', titleEn: 'Best Hospitals in Chengdu for International Patients: 4 Verified Profiles', titleZh: '成都适合外籍患者的医院：4 家可核验资料对照', category: 'City Guide', sourceLabel: '4 Chengdu hospital official profiles compiled by hospitalchina.org', sourceUrl: '/hospitals', verifiedAt: VERIFIED_AT },
  { id: 'treatment-cost-comparison', titleEn: 'Cost of Medical Treatment in China: Official Price References & International Comparison', titleZh: '中国医疗费用参考：官方价目与国际对比', category: 'Cost Data', sourceLabel: 'Official government price lists + People’s Daily / China Economic News / Xinhua reports', sourceUrl: '/prices', verifiedAt: VERIFIED_AT }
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

function cityHubLinks(currentId, zh) {
  const cities = [
    ['beijing-international-hospitals', '北京', 'Beijing'],
    ['shanghai-international-hospitals', '上海', 'Shanghai'],
    ['guangzhou-international-hospitals', '广州', 'Guangzhou'],
    ['chengdu-international-hospitals', '成都', 'Chengdu']
  ];
  const links = cities.filter(([cid]) => cid !== currentId)
    .map(([cid, czh, cen]) => `<a href="topic?id=${cid}" style="color:var(--primary);margin-right:14px">${esc(zh ? czh : cen)} →</a>`).join('');
  return `<h2 style="font-size:17px;margin:22px 0 10px">${zh ? '其他城市医院对照' : 'Compare other cities'}</h2>
    <p style="line-height:1.9;margin:0">${links}<a href="topic?id=visa-entry" style="color:var(--primary);margin-right:14px">${zh ? '签证与入境' : 'Visa &amp; entry'} →</a><a href="guide" style="color:var(--primary)">${zh ? '免费咨询' : 'Free enquiry'} →</a></p>`;
}

// Topic-specific, data-derived tables (never hardcoded numbers).
export function topicContent(id, lang) {
  const zh = lang === 'zh';
  const s = computeStats();
  const def = getTopic(id);
  if (!def) return null;
  let leadZh = '', leadEn = '', rows = [], headersZh = [], headersEn = [], notesZh = '', notesEn = '';
  let titleZh = '', titleEn = '', descZh = '', descEn = '', extraZh = '', extraEn = '';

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
    titleZh = '国际商业保险在中国医院直付对照表：Aetna、Cigna、Bupa 等';
    titleEn = 'Direct Billing in China: Aetna, Cigna, Bupa & Allianz Hospital List';
    descZh = '按保险公司列出中国医院公开资料中支持直付的家数与具体医院，并说明直付与事后理赔的区别、核验方式；实际赔付以保单条款为准。';
    descEn = 'Which Chinese hospitals list Aetna, Cigna, Bupa, Allianz, AXA and MSH direct billing? Verified counts, named hospitals and a pre-travel checklist.';
    const byInsurer = {};
    for (const h of s.hospitals) for (const ins of h.insurance || []) (byInsurer[ins] = byInsurer[ins] || []).push(h);
    const insurerRows = s.byInsurance.slice(0, 6).map(([ins]) => {
      const list = (byInsurer[ins] || []).slice(0, 8).map(h =>
        `<a href="hospital-detail?id=${esc(h.id)}" style="color:var(--primary)">${esc(zh ? h.name : (h.nameEn || h.name))}</a>`
      ).join('、');
      return `<p style="line-height:1.9;margin:0 0 8px"><strong>${esc(ins)}（${(byInsurer[ins] || []).length} 家）</strong>：${list}</p>`;
    }).join('');
    const directHospitals = s.hospitals.filter(h => (h.insurance || []).length > 0);
    const directLinks = directHospitals.map(h =>
      `<a href="guide?hospital=${esc(h.id)}#consult" style="color:var(--primary);display:inline-block;margin:0 12px 6px 0">${esc(zh ? h.name : (h.nameEn || h.name))} →</a>`
    ).join('');
    extraZh = `<h2 style="font-size:17px;margin:22px 0 10px">按保险机构查看医院名单</h2>${insurerRows}
      <p style="line-height:1.9;margin:10px 0 0">直付（Direct Billing）指医院与保险公司直接结算，通常只需支付自付部分；事后理赔（Reimbursement）需先全额垫付再凭发票与病历申请报销。出发前请向医院国际部与承保方同时确认网络状态、免赔额与理赔范围。</p>
      <h2 style="font-size:17px;margin:22px 0 10px">${directHospitals.length} 家列明国际保险的医院：站内免费咨询入口</h2>
      <p style="line-height:1.9;margin:0">${directLinks}</p>
      <p style="line-height:1.9;margin:10px 0 0">提交咨询后由我们在本站内协助整理预核保信息与就诊问题，无需跳转其他平台。下方提供预核保邮件模板与理赔材料清单；常见问题见 <a href="qa?id=k005" style="color:var(--primary)">直付问答</a> 与 <a href="qa?id=k061" style="color:var(--primary)">理赔材料问答</a>。</p>`;
    extraEn = `<h2 style="font-size:17px;margin:22px 0 10px">Hospitals by insurer</h2>${insurerRows}
      <p style="line-height:1.9;margin:10px 0 0">Direct billing means the hospital settles directly with your insurer and you pay only the uncovered portion; reimbursement requires upfront payment and a claim with invoices and records. Confirm network status, deductibles and coverage with both hospital and insurer before travel.</p>
      <h2 style="font-size:17px;margin:22px 0 10px">${directHospitals.length} hospitals listing international insurers: in-platform enquiry</h2>
      <p style="line-height:1.9;margin:0">${directLinks}</p>
      <p style="line-height:1.9;margin:10px 0 0">Submit an enquiry here to organize pre-verification details in-platform — no external platform required. A pre-verification email template and reimbursement checklist follow; see also <a href="qa?id=k005" style="color:var(--primary)">direct-billing Q&amp;A</a> and <a href="qa?id=k061" style="color:var(--primary)">reimbursement documents Q&amp;A</a>.</p>`;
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
    titleZh = '复旦中国医院排行榜：2024 综合五档与 2023 专科声誉数据';
    titleEn = 'Fudan China Hospital Rankings: 2024 Tiers & 2023 Specialty Data';
    descZh = '说明复旦版 2024 中国医院综合排行榜 A++++ 至 A 五档口径（同档不分先后）与 2023 专科声誉榜的区别，提供 38 个专科原始数据、榜首医院、2024 A++++ 档示例医院与一手发布链接；声誉值不等于患者评分或疗效保证。';
    descEn = 'Understand the Fudan 2024 comprehensive hospital ranking (A++++ to A tiers, no order within a tier) vs. the 2023 specialty reputation ranking: 38 specialties, No.1 hospitals, A++++ examples and primary sources. Reputation scores are not patient ratings or outcome guarantees.';
    const a4 = s.hospitals.filter(h => /2024 综合 A\+\+\+\+/i.test(h.ranking || ''));
    const a4List = a4.map(h =>
      `<a href="hospital-detail?id=${esc(h.id)}" style="color:var(--primary)">${esc(zh ? h.name : (h.nameEn || h.name))}</a>`
    ).join('、');
    extraZh = `<h2 style="font-size:17px;margin:22px 0 10px">2024 综合榜与 2023 专科榜：口径不同，请勿混用</h2>
      <p style="line-height:1.9;margin:0 0 10px">复旦版《2024 年度中国医院综合排行榜》于 2024-11-16 发布，采用 A++++、A+++、A++、A+、A 五个等级，每档 20 家医院；<strong>同一等级不分先后、不设具体名次</strong>，以行政编码和笔画为序。这与按专科列出第 1 至第 10 名的《专科声誉排行榜》是两套不同口径，不能互相替代。原始综合榜见 <a href="${FUDAN_GENERAL_2024}" target="_blank" rel="noopener noreferrer" style="color:var(--primary)">复旦大学医院管理研究所综合榜（2024）</a>。</p>
      <p style="line-height:1.9;margin:0 0 10px">本页数据表取自本站收录的 <strong>2023 年度专科声誉排行榜 ${rankings.length} 个专科</strong>，保留每一项的声誉值与原始发布链接。2024 综合榜 A++++ 档在本站医院资料中标注的示例医院包括：${a4List}；完整五档名单请以上述一手榜单为准。</p>
      <h2 style="font-size:17px;margin:22px 0 10px">榜单如何产生，国际患者应如何解读</h2>
      <p style="line-height:1.9;margin:0 0 10px">复旦版榜单由复旦大学医院管理研究所组织全国同行专家声誉投票形成。声誉值反映同行专家对学科声誉的评价，并非患者满意度、治疗成功率或官方行政评级。</p>
      <p style="line-height:1.9;margin:0 0 10px">对国际患者的实用建议：先按疾病所属专科查 <a href="specialty-rankings" style="color:var(--primary)">科室排名</a> 与 <a href="topic?id=cancer-hospitals-china" style="color:var(--primary)">肿瘤专题</a> 确定候选医院，再逐一核验医院官网、国际部联系方式、服务语言与商业保险直付范围；诊疗决策以执业医师意见为准。</p>
      <p style="line-height:1.9;margin:0">可信度核验：榜首与示例医院均可跳转至 <a href="hospitals" style="color:var(--primary)">医院名录</a> 查看官方网站与联系方式；常见问题见 <a href="qa?id=k008" style="color:var(--primary)">榜单评选方法</a> 与 <a href="qa?id=k079" style="color:var(--primary)">综合第一名的口径</a>。</p>`;
    extraEn = `<h2 style="font-size:17px;margin:22px 0 10px">2024 overall ranking vs. 2023 specialty ranking</h2>
      <p style="line-height:1.9;margin:0 0 10px">The Fudan 2024 China Hospital Comprehensive Ranking (released 2024-11-16) uses five grades — A++++, A+++, A++, A+ and A — with 20 hospitals per grade. <strong>Hospitals in the same grade are not ranked against each other</strong> and are ordered by administrative code and stroke count. This differs from the specialty reputation lists that rank hospitals 1–10 per specialty. Original overall ranking: <a href="${FUDAN_GENERAL_2024}" target="_blank" rel="noopener noreferrer" style="color:var(--primary)">Fudan 2024 Comprehensive Ranking</a>.</p>
      <p style="line-height:1.9;margin:0 0 10px">The table above is our <strong>2023 Specialty Reputation Ranking across ${rankings.length} specialties</strong>, with original source links and scores. Hospitals labeled A++++ in our own records include: ${a4List}. Refer to the primary ranking for all five complete tiers.</p>
      <h2 style="font-size:17px;margin:22px 0 10px">How the ranking is compiled and how to read it</h2>
      <p style="line-height:1.9;margin:0 0 10px">Fudan rankings are produced through peer-expert reputation voting. Scores reflect peer judgment — not patient satisfaction, success rates or government accreditation.</p>
      <p style="line-height:1.9;margin:0 0 10px">For international patients: start with the relevant specialty in <a href="specialty-rankings" style="color:var(--primary)">specialty rankings</a> or our <a href="topic?id=cancer-hospitals-china" style="color:var(--primary)">oncology brief</a>, then verify each hospital's official website, international department contact, languages and direct-billing insurers. Clinical decisions belong to a qualified physician.</p>
      <p style="line-height:1.9;margin:0">Verification: every listed hospital links to our <a href="hospitals" style="color:var(--primary)">hospital directory</a>; see also <a href="qa?id=k008" style="color:var(--primary)">how the ranking works</a> and <a href="qa?id=k079" style="color:var(--primary)">the No.1 question</a>.</p>`;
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
  } else if (id === 'beijing-international-hospitals') {
    const bj = s.hospitals.filter(h => h.city === '北京');
    const bjEnglish = bj.filter(h => (h.languages || []).some(l => /English/i.test(l))).length;
    const bjIns = [...new Set(bj.flatMap(h => h.insurance || []))];
    leadZh = `本站收录北京 ${bj.length} 家医院资料，其中 ${bjEnglish} 家列明英语服务、${bj.filter(h => /三甲|Class A Tertiary/i.test(h.level || '')).length} 家为三级甲等，覆盖 ${bjIns.length} 个国际商业保险品牌；以下按官方资料列出可核验信息，供外籍患者筛选。`;
    leadEn = `Our directory covers ${bj.length} hospitals in Beijing, ${bjEnglish} listing English-language services and ${bj.filter(h => /三甲|Class A Tertiary/i.test(h.level || '')).length} Class A Tertiary institutions, with ${bjIns.length} international insurers listed. Compare verified official details below.`;
    headersZh = ['医院', '等级', '英语', '国际保险', '官网']; headersEn = ['Hospital', 'Level', 'English', 'International insurers', 'Official website'];
    rows = bj.map(h => [
      zh ? h.name : (h.nameEn || h.name),
      h.level || '',
      (h.languages || []).some(l => /English/i.test(l)) ? (zh ? '有' : 'Yes') : (zh ? '需核实' : 'Verify'),
      (h.insurance || []).join(', ') || (zh ? '需核实' : 'Verify'),
      h.website || ''
    ]);
    notesZh = '统计口径：data/hospitals.json 中 city=北京 的已发布记录；服务语言、直付保险与预约方式可能变动，请以医院官网及保险公司最新确认结果为准。';
    notesEn = 'Method: published records with city=Beijing in data/hospitals.json. Languages, direct billing and booking channels may change — confirm with the hospital and insurer.';
    extraZh = `<h2 style="font-size:17px;margin:22px 0 10px">在北京就医的实用提示</h2><p style="line-height:1.9;margin:0">先按专科确定候选医院（可参考 <a href="specialty-rankings" style="color:var(--primary)">科室排名</a>），再核对医院官网的国际部电话、服务语言与保险直付范围；签证与入境规则以 <a href="qa?id=k001" style="color:var(--primary)">官方政策问答</a> 为准。本页免费提供信息，不构成诊疗建议。</p>` + cityHubLinks(id, true);
    extraEn = `<h2 style="font-size:17px;margin:22px 0 10px">Practical notes for treatment in Beijing</h2><p style="line-height:1.9;margin:0">Shortlist by specialty first (see <a href="specialty-rankings" style="color:var(--primary)">specialty rankings</a>), then verify international department contacts, languages and direct billing on the hospital's official site. For entry rules see our <a href="qa?id=k001" style="color:var(--primary)">visa Q&amp;A</a>. Free information only — not medical advice.</p>` + cityHubLinks(id, false);
  } else if (id === 'international-patient-hospitals') {
    const byTypeZh = { public: '公立三甲医院', international: '外资/国际医院', private: '私立医院' };
    const byTypeEn = { public: 'Public Tertiary', international: 'International Hospital', private: 'Private Hospital' };
    leadZh = `中国医院主要分为公立三甲、外资国际医院与私立医院三类。本站收录 ${s.hospitalCount} 家医院，其中 ${s.byType.filter(([k]) => k === 'public').reduce((a, [, v]) => a + v, 0)} 家为公立医院、${s.english} 家列明英语服务、${s.byInsurance.length} 个国际保险品牌被列明支持；选型应结合专科实力、语言、保险与预算。`;
    leadEn = `Hospitals in China fall mainly into public tertiary, international/foreign-invested and private categories. Our ${s.hospitalCount} profiles include ${s.byType.filter(([k]) => k === 'public').reduce((a, [, v]) => a + v, 0)} public hospitals, ${s.english} listing English service and ${s.byInsurance.length} international insurers. Choose by specialty strength, language, insurance and budget.`;
    headersZh = ['医院类型', '收录数量', '主要特点', '适合场景']; headersEn = ['Hospital type', 'Profiles', 'Key characteristics', 'Best fit'];
    rows = s.byType.map(([k, v]) => [
      zh ? (byTypeZh[k] || k) : (byTypeEn[k] || k), String(v),
      zh ? (k === 'public' ? '专科实力强、覆盖广；国际部需单独预约' : k === 'international' ? '多语言与保险直付较成熟、环境私密' : '服务灵活、预约相对便捷') : (k === 'public' ? 'Broad specialty depth; international dept booked separately' : k === 'international' ? 'Multilingual and direct billing, private setting' : 'Flexible scheduling and private service'),
      zh ? (k === 'public' ? '复杂疾病、专科诊疗' : '语言/保险优先、体检与产科等') : (k === 'public' ? 'Complex conditions, specialty care' : 'Language/insurance priority, checkups, maternity')
    ]);
    notesZh = '统计口径：data/hospitals.json 中 status=published 的 type 字段；具体服务与直付范围以医院官网与承保方确认为准。';
    notesEn = 'Method: type field of published records in data/hospitals.json. Confirm services and direct billing with the hospital and insurer.';
    extraZh = `<h2 style="font-size:17px;margin:22px 0 10px">四步筛选路径</h2><p style="line-height:1.9;margin:0">① 按疾病查 <a href="specialty-rankings" style="color:var(--primary)">复旦专科声誉榜</a> 确定候选医院；② 在 <a href="hospitals" style="color:var(--primary)">医院名录</a> 核对等级、官网、服务语言与保险；③ 参考 <a href="topic?id=visa-entry" style="color:var(--primary)">签证政策</a> 与 <a href="qa?id=k016" style="color:var(--primary)">病历准备清单</a>；④ 通过医院官方渠道预约。本站免费且非中介，不提供诊疗建议。</p>`;
    extraEn = `<h2 style="font-size:17px;margin:22px 0 10px">Four-step selection path</h2><p style="line-height:1.9;margin:0">① Shortlist by specialty using the <a href="specialty-rankings" style="color:var(--primary)">Fudan rankings</a>; ② verify grade, official website, languages and insurers in our <a href="hospitals" style="color:var(--primary)">hospital directory</a>; ③ review <a href="topic?id=visa-entry" style="color:var(--primary)">visa rules</a> and the <a href="qa?id=k016" style="color:var(--primary)">document checklist</a>; ④ book via the hospital's official channel. Free and independent — not medical advice.</p>`;
  } else if (id === 'shanghai-international-hospitals') {
    const sh = s.hospitals.filter(h => h.city === '上海');
    const shIns = [...new Set(sh.flatMap(h => h.insurance || []))];
    leadZh = `本站收录上海 ${sh.length} 家医院资料，其中 ${sh.filter(h => (h.languages || []).some(l => /English/i.test(l))).length} 家列明英语服务、${sh.filter(h => /三甲|Class A Tertiary/i.test(h.level || '')).length} 家为三级甲等，覆盖 ${shIns.length} 个国际商业保险品牌。`;
    leadEn = `Our directory covers ${sh.length} hospitals in Shanghai, ${sh.filter(h => (h.languages || []).some(l => /English/i.test(l))).length} listing English-language services and ${sh.filter(h => /三甲|Class A Tertiary/i.test(h.level || '')).length} Class A Tertiary institutions, with ${shIns.length} international insurers listed.`;
    headersZh = ['医院', '等级', '英语', '国际保险', '官网']; headersEn = ['Hospital', 'Level', 'English', 'International insurers', 'Official website'];
    rows = sh.map(h => [
      zh ? h.name : (h.nameEn || h.name), h.level || '',
      (h.languages || []).some(l => /English/i.test(l)) ? (zh ? '有' : 'Yes') : (zh ? '需核实' : 'Verify'),
      (h.insurance || []).join(', ') || (zh ? '需核实' : 'Verify'), h.website || ''
    ]);
    notesZh = '统计口径：data/hospitals.json 中 city=上海 的已发布记录；具体服务语言、直付保险与预约方式以医院官网及承保方确认为准。';
    notesEn = 'Method: published records with city=Shanghai in data/hospitals.json. Verify languages, direct billing and booking with the hospital and insurer.';
    extraZh = `<h2 style="font-size:17px;margin:22px 0 10px">上海就医补充参考</h2><p style="line-height:1.9;margin:0">关于上海高水平公立医院国际医疗旅游试点，见 <a href="topic?id=shanghai-international-medical-tourism" style="color:var(--primary)">试点政策与医院说明</a>；签证与入境规则见 <a href="qa?id=k001" style="color:var(--primary)">官方政策问答</a>。本站免费提供信息，不构成诊疗建议。</p>` + cityHubLinks(id, true);
    extraEn = `<h2 style="font-size:17px;margin:22px 0 10px">Additional Shanghai notes</h2><p style="line-height:1.9;margin:0">For Shanghai's international medical tourism pilot see <a href="topic?id=shanghai-international-medical-tourism" style="color:var(--primary)">our policy brief</a>; for entry rules see <a href="qa?id=k001" style="color:var(--primary)">our visa Q&amp;A</a>. Free information only — not medical advice.</p>` + cityHubLinks(id, false);
  } else if (id === 'cancer-hospitals-china') {
    const sp = readJSON('specialty-rankings').find(x => x.id === 'sp-oncology');
    const list = (sp && sp.hospitals) || [];
    leadZh = `依据复旦版《2023年度中国医院专科声誉排行榜》肿瘤科前 ${list.length} 强，榜首为中国医学科学院肿瘤医院；本站收录的榜单医院可直接查看官网、语言服务与国际保险信息，声誉值反映同行专家评价，不等于疗效保证。`;
    leadEn = `The Fudan 2023 Specialty Reputation Ranking lists ${list.length} leading oncology hospitals in China, led by Cancer Hospital of the Chinese Academy of Medical Sciences. Reputation scores reflect peer voting, not outcome guarantees.`;
    headersZh = ['排名', '医院', '声誉值', '本站资料']; headersEn = ['Rank', 'Hospital', 'Reputation score', 'Profile'];
    rows = list.map(h => {
      const prof = s.hospitals.find(x => x.id === h.hospitalId);
      return [String(h.rank), zh ? h.name : (h.nameEn || h.name), h.score != null ? String(h.score) : '',
        prof ? (zh ? '有资料' : 'Available') : (zh ? '榜单收录' : 'Ranking only')];
    });
    notesZh = '榜单来源：复旦大学医院管理研究所 2023 年度专科声誉排行榜（2024-11-16 发布）；治疗选择请以执业医师意见为准。';
    notesEn = 'Ranking source: Fudan University Hospital Management Institute 2023 edition (released 2024-11-16). Clinical decisions belong to a qualified physician.';
    extraZh = `<h2 style="font-size:17px;margin:22px 0 10px">如何使用肿瘤科榜单</h2><p style="line-height:1.9;margin:0">先按肿瘤类型与所在城市筛选候选医院，再在 <a href="hospitals" style="color:var(--primary)">医院名录</a> 核验国际部、官方电话、服务语言与保险直付；完整 38 个专科见 <a href="topic?id=fudan-rankings" style="color:var(--primary)">复旦榜方法说明</a>。</p>`;
    extraEn = `<h2 style="font-size:17px;margin:22px 0 10px">How to use the oncology ranking</h2><p style="line-height:1.9;margin:0">Shortlist by cancer type and city, then verify international department contacts, languages and direct billing in our <a href="hospitals" style="color:var(--primary)">hospital directory</a>. See our <a href="topic?id=fudan-rankings" style="color:var(--primary)">ranking methodology</a> for all 38 specialties.</p>`;
  } else if (id === 'shanghai-international-medical-tourism') {
    const named = ['h-003', 'h-019', 'h-018', 'h-002']; // 仅报道明确点名的瑞金、中山、仁济、华山，不推测完整13家名单
    const picked = named.map(id => s.hospitals.find(h => h.id === id)).filter(Boolean);
    leadZh = `中国新闻网报道，上海启动高水平公立医院国际医疗旅游试点，首批 13 家三甲医院入选，报道明确点名瑞金、中山、仁济、华山等机构。本站据此列出可核验的医院资料，完整 13 家名单以原始报道为准。`;
    leadEn = `China News Service reports that Shanghai launched a pilot for high-level public hospital international medical tourism, with 13 Class A Tertiary hospitals in the first batch. The report explicitly names Ruijin, Zhongshan, Renji and Huashan; refer to the original notice for the full list.`;
    headersZh = ['报道点名医院', '城市', '级别', '本站资料']; headersEn = ['Named in report', 'City', 'Level', 'Profile'];
    rows = picked.map(h => [zh ? h.name : (h.nameEn || h.name), zh ? h.city : (h.cityEn || h.city), h.level || '',
      `<a href="hospital-detail?id=${esc(h.id)}" style="color:var(--primary)">${zh ? '查看详情 →' : 'View profile →'}</a>`]);
    notesZh = '来源：中国新闻网（2026-01）报道，仅整理报道明确提及的机构，未推测其余入选名单；试点政策与医院资质以官方公告为准。';
    notesEn = 'Source: China News Service (2026-01). Only explicitly named hospitals are listed; the remaining pilot institutions are not inferred. Verify with official notices.';
    extraZh = `<h2 style="font-size:17px;margin:22px 0 10px">上海国际患者医院对照</h2><p style="line-height:1.9;margin:0">上海 21 家收录医院的语言服务、国际保险与官网见 <a href="topic?id=shanghai-international-hospitals" style="color:var(--primary)">上海医院对照表</a>；签证政策见 <a href="topic?id=visa-entry" style="color:var(--primary)">一手来源汇编</a>。</p>`;
    extraEn = `<h2 style="font-size:17px;margin:22px 0 10px">Compare Shanghai hospitals</h2><p style="line-height:1.9;margin:0">Languages, insurers and official websites for 21 Shanghai hospitals are in our <a href="topic?id=shanghai-international-hospitals" style="color:var(--primary)">Shanghai directory</a>; see also our <a href="topic?id=visa-entry" style="color:var(--primary)">visa source brief</a>.</p>`;
  } else if (id === 'guangzhou-international-hospitals' || id === 'chengdu-international-hospitals') {
    const city = id.startsWith('guangzhou') ? '广州' : '成都';
    const cityEn = id.startsWith('guangzhou') ? 'Guangzhou' : 'Chengdu';
    const list = s.hospitals.filter(h => h.city === city);
    const eng = list.filter(h => (h.languages || []).some(l => /English/i.test(l))).length;
    const ins = [...new Set(list.flatMap(h => h.insurance || []))];
    leadZh = `本站收录${city} ${list.length} 家医院资料，其中 ${eng} 家列明英语服务、覆盖 ${ins.length} 个国际商业保险品牌；以下按官方资料列出可核验信息，供外籍患者筛选。`;
    leadEn = `Our directory covers ${list.length} hospitals in ${cityEn}, ${eng} listing English-language services and ${ins.length} international insurers. Compare verified official details below.`;
    headersZh = ['医院', '等级', '英语', '国际保险', '官网']; headersEn = ['Hospital', 'Level', 'English', 'International insurers', 'Official website'];
    rows = list.map(h => [
      zh ? h.name : (h.nameEn || h.name), h.level || '',
      (h.languages || []).some(l => /English/i.test(l)) ? (zh ? '有' : 'Yes') : (zh ? '需核实' : 'Verify'),
      (h.insurance || []).join(', ') || (zh ? '需核实' : 'Verify'), h.website || ''
    ]);
    notesZh = `统计口径：data/hospitals.json 中 city=${city} 的已发布记录；服务语言、直付保险与预约方式以医院官网及承保方确认为准。`;
    notesEn = `Method: published records with city=${cityEn} in data/hospitals.json. Verify languages, direct billing and booking with the hospital and insurer.`;
    extraZh = `<h2 style="font-size:17px;margin:22px 0 10px">${city}就医补充参考</h2><p style="line-height:1.9;margin:0">可按专科查 <a href="specialty-rankings" style="color:var(--primary)">复旦专科声誉榜</a>，签证与入境规则见 <a href="topic?id=visa-entry" style="color:var(--primary)">一手来源汇编</a>。本站免费提供信息，不构成诊疗建议。</p>` + cityHubLinks(id, true);
    extraEn = `<h2 style="font-size:17px;margin:22px 0 10px">${cityEn} treatment notes</h2><p style="line-height:1.9;margin:0">Shortlist by specialty using the <a href="specialty-rankings" style="color:var(--primary)">Fudan rankings</a>; see our <a href="topic?id=visa-entry" style="color:var(--primary)">visa source brief</a> for entry rules. Free information only — not medical advice.</p>` + cityHubLinks(id, false);
  } else if (id === 'treatment-cost-comparison') {
    const news = readJSON('news');
    const ids = ['news-071', 'news-072', 'news-069', 'news-074', 'news-073', 'news-068'];
    const picked = ids.map(i => news.find(n => n.id === i)).filter(Boolean);
    leadZh = `中国医疗费用显著低于欧美，但具体金额取决于治疗项目、医院与耗材。以下汇总人民日报、中国经济新闻网、新华网等公开报道中的可比数据，并指向本站官方价目表；本页不是治疗报价，请以医院书面报价为准。`;
    leadEn = `Treatment in China is generally far less expensive than in Western countries, though exact charges depend on procedure, hospital and materials. Below are verifiable comparisons from People's Daily, China Economic News and Xinhua, plus our official price reference. This is not a treatment quote.`;
    headersZh = ['主题', '公开报道要点', '来源', '日期']; headersEn = ['Topic', 'Reported comparison', 'Source', 'Date'];
    rows = picked.map(n => [zh ? n.title : (n.titleEn || n.title), zh ? n.summary : (n.summaryEn || n.summary), n.source || '', n.date || '']);
    notesZh = '以上均为公开报道整理，非医院报价或支付承诺；实际费用以就诊医院书面明细为准。三城影像、化验、门诊与床位官方价目见 /prices。';
    notesEn = 'Compiled from public reports, not hospital quotes or payment guarantees. Actual charges follow the treating hospital’s written estimate; see /prices for official Beijing, Shanghai and Guangzhou item prices.';
    const threeTierZh = `<h2 style="font-size:17px;margin:22px 0 10px">三档就医渠道与定价机制</h2>
      <div style="overflow-x:auto"><table class="data-table" style="width:100%;border-collapse:collapse;font-size:13px;line-height:1.7">
        <thead><tr><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">对比维度</th><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">公立医院普通门诊</th><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">公立医院特需 / 国际医疗部</th><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">私立 / 国际医院</th></tr></thead>
        <tbody>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border)">定价依据</td><td style="padding:8px;border-bottom:1px solid var(--border)">政府指导价，按项目逐项计费</td><td style="padding:8px;border-bottom:1px solid var(--border)">市场调节价，规模受监管比例限制</td><td style="padding:8px;border-bottom:1px solid var(--border)">市场调节价，按医院报价</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border)">门诊费参考</td><td style="padding:8px;border-bottom:1px solid var(--border)">普通门诊 <a href="prices" style="color:var(--primary)">$1–4 / 次</a>（官方价目）</td><td style="padding:8px;border-bottom:1px solid var(--border)">按医院书面报价，需单独预约</td><td style="padding:8px;border-bottom:1px solid var(--border)">按医院书面报价，含预约制服务</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border)">语言支持</td><td style="padding:8px;border-bottom:1px solid var(--border)">中文为主，部分医生可用英语</td><td style="padding:8px;border-bottom:1px solid var(--border)">通常配备双语员工与预约服务</td><td style="padding:8px;border-bottom:1px solid var(--border)">双语服务较常见</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border)">商业保险</td><td style="padding:8px;border-bottom:1px solid var(--border)">通常先自付、事后理赔</td><td style="padding:8px;border-bottom:1px solid var(--border)">大型公立医院国际部多签有直付协议</td><td style="padding:8px;border-bottom:1px solid var(--border)">商业保险直付较常见，需核对网络</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border)">急诊</td><td style="padding:8px;border-bottom:1px solid var(--border)">24 小时急诊科</td><td style="padding:8px;border-bottom:1px solid var(--border)">依托所在医院急诊资源</td><td style="padding:8px;border-bottom:1px solid var(--border)">多为急症门诊，需确认急诊能力</td></tr>
          <tr><td style="padding:8px">适合场景</td><td style="padding:8px">复杂重症、预算敏感</td><td style="padding:8px">顶级专科 + 语言与保险兼顾</td><td style="padding:8px">语言优先、体检与家庭医疗</td></tr>
        </tbody>
      </table></div>
      <p style="font-size:12.5px;color:var(--text-muted);line-height:1.8;margin:8px 0 0">定价机制依据国家医疗服务价格政策与本站 <a href="prices" style="color:var(--primary)">官方价目参考</a>；特需与国际部、私立医院费用为市场调节价，本站不提供报价，请向医院索取书面明细。</p>`;
    const threeTierEn = `<h2 style="font-size:17px;margin:22px 0 10px">Three care tiers and how pricing works</h2>
      <div style="overflow-x:auto"><table class="data-table" style="width:100%;border-collapse:collapse;font-size:13px;line-height:1.7">
        <thead><tr><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">Dimension</th><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">Public general outpatient</th><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">Public VIP / International Dept.</th><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">Private / International hospital</th></tr></thead>
        <tbody>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border)">Pricing basis</td><td style="padding:8px;border-bottom:1px solid var(--border)">Government-guided item prices</td><td style="padding:8px;border-bottom:1px solid var(--border)">Market-priced, capped by regulation</td><td style="padding:8px;border-bottom:1px solid var(--border)">Market-priced</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border)">Consultation fee</td><td style="padding:8px;border-bottom:1px solid var(--border)"><a href="prices" style="color:var(--primary)">$1–4 / visit</a> (official price lists)</td><td style="padding:8px;border-bottom:1px solid var(--border)">Hospital written quote, separate booking</td><td style="padding:8px;border-bottom:1px solid var(--border)">Hospital written quote, appointment-based</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border)">Language</td><td style="padding:8px;border-bottom:1px solid var(--border)">Mostly Chinese; some English-speaking doctors</td><td style="padding:8px;border-bottom:1px solid var(--border)">Usually bilingual staff and booking</td><td style="padding:8px;border-bottom:1px solid var(--border)">Bilingual service commonly available</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border)">Insurance</td><td style="padding:8px;border-bottom:1px solid var(--border)">Usually pay upfront, claim later</td><td style="padding:8px;border-bottom:1px solid var(--border)">Many major public international departments sign direct-billing agreements</td><td style="padding:8px;border-bottom:1px solid var(--border)">Direct billing common; verify network</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border)">Emergency</td><td style="padding:8px;border-bottom:1px solid var(--border)">24-hour emergency department</td><td style="padding:8px;border-bottom:1px solid var(--border)">Access to host hospital emergency care</td><td style="padding:8px;border-bottom:1px solid var(--border)">Often urgent-care clinic, not full ED</td></tr>
          <tr><td style="padding:8px">Best fit</td><td style="padding:8px">Complex conditions, budget-sensitive</td><td style="padding:8px">Top specialty plus language &amp; insurance</td><td style="padding:8px">Language priority, checkups, family care</td></tr>
        </tbody>
      </table></div>
      <p style="font-size:12.5px;color:var(--text-muted);line-height:1.8;margin:8px 0 0">Pricing basis follows national medical service price policy and our <a href="prices" style="color:var(--primary)">official price reference</a>. VIP/international and private fees are market-priced; we do not quote prices — request a written estimate from the hospital.</p>`;
    const sourceCards = picked.map(n => {
      const u = String(n.sourceUrl || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
      return `<li style="margin-bottom:6px"><a href="news-detail?id=${esc(n.id)}" style="color:var(--primary)">${esc(zh ? n.title : (n.titleEn || n.title))}</a> — ${esc(n.source || '')}（${esc(n.date || '')}）· <a href="${u}" target="_blank" rel="noopener noreferrer" style="color:var(--primary)">${zh ? '原始报道 ↗' : 'Original report ↗'}</a></li>`;
    }).join('');
    extraZh = `${threeTierZh}
      <h2 style="font-size:17px;margin:22px 0 10px">6 条可比费用公开报道（一手来源）</h2>
      <ul style="font-size:13px;line-height:1.8;margin:0 0 14px;padding-left:20px">${sourceCards}</ul>
      <h2 style="font-size:17px;margin:22px 0 10px">官方价目与付款方式</h2><p style="line-height:1.9;margin:0">本站 <a href="prices" style="color:var(--primary)">官方价目参考</a> 按北京、上海、广州列出影像检查、化验、门诊与住院床位等政府指导价；每家医院可接受的实际付款方式与商保直付范围不同，见 <a href="qa?id=k038" style="color:var(--primary)">付款方式问答</a> 与 <a href="topic?id=insurance-direct-billing" style="color:var(--primary)">保险直付对照表</a>。需要按病种整理信息可在 <a href="guide" style="color:var(--primary)">本站免费咨询</a> 提交。</p>`;
    extraEn = `${threeTierEn}
      <h2 style="font-size:17px;margin:22px 0 10px">6 public reports with primary sources</h2>
      <ul style="font-size:13px;line-height:1.8;margin:0 0 14px;padding-left:20px">${sourceCards}</ul>
      <h2 style="font-size:17px;margin:22px 0 10px">Official item prices &amp; payment</h2><p style="line-height:1.9;margin:0">Our <a href="prices" style="color:var(--primary)">official price reference</a> lists government-guided imaging, lab, consultation and bed prices in Beijing, Shanghai and Guangzhou. Payment methods and direct billing vary by hospital — see <a href="qa?id=k038" style="color:var(--primary)">payment methods</a> and our <a href="topic?id=insurance-direct-billing" style="color:var(--primary)">insurance direct-billing table</a>. Submit a <a href="guide" style="color:var(--primary)">free in-platform enquiry</a> to organize condition-specific questions.</p>`;
  }

  return { def, lead: zh ? leadZh : leadEn, headers: zh ? headersZh : headersEn, rows,
    notes: zh ? notesZh : notesEn,
    title: zh ? (titleZh || def.titleZh) : (titleEn || def.titleEn),
    description: zh ? (descZh || leadZh) : (descEn || leadEn),
    extra: zh ? (extraZh || '') : (extraEn || '') };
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
  const cta = zh
    ? `<p style="margin-top:14px"><a href="guide" style="color:var(--primary)">免费获取医院与就诊信息 →</a></p>`
    : `<p style="margin-top:14px"><a href="guide" style="color:var(--primary)">Free hospital &amp; treatment information →</a></p>`;
  return { html: facts + provenance + cta, plain: summary + '\n' + (zh ? contextZh : contextEn) };
}
