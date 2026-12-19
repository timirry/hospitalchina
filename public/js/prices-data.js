// Public hospital price reference data for hospitalchina.org.
// Sources (official / authoritative, accessed 2026-12):
//  - China National Healthcare Security Administration (NHSA), nhsa.gov.cn
//  - Beijing / Shanghai / Guangzhou Healthcare Security Administrations
//  - Jiangsu Provincial People's Hospital price disclosure
//  - Zhejiang University Women's Hospital price disclosure
//  - Guangdong / Anhui / Shandong provincial medical service price lists
// All figures are in CNY (RMB). Government-guided prices are ceilings and may be
// lower in practice. Reference only — confirm with the treating hospital.
const PRICE_DATA = {
  meta: {
    updated: '2026-12',
    usdRate: 7.2,
    notice: {
      zh: '以下价格为公立医院政府指导价最高限价或公开参考区间，实际收费因医院等级、设备、地区和具体项目而异，通常可下浮；特需服务实行市场调节价。仅供参考，请以就诊医院现场公示价格为准。医保报销比例各地不同，本表不含报销。',
      en: 'Figures are government-guided ceilings or public reference ranges for public hospitals. Actual charges vary by hospital level, equipment, region and item, and are usually lower; VIP services are market-priced. For reference only — confirm with the treating hospital. Insurance reimbursement varies by region and is not included.'
    }
  },

  cityRules: [
    { city: '北京', cityEn: 'Beijing', desc: '由北京市医疗保障局定价，公立医院统一执行，最近一次调整 2024 年 11 月；医保覆盖多数基础检查。', descEn: 'Set by the Beijing Healthcare Security Administration; unified across public hospitals, last adjusted Nov 2024. Insurance covers most basic tests.' },
    { city: '上海', cityEn: 'Shanghai', desc: '见《上海市医疗服务价格表（2024）》；MRI/CT 按部位计费，最多 3 个部位，第 2 部位按 75%、第 3 部位按 50% 计；价格为公立医院上限。', descEn: 'Per the 2024 Shanghai medical service price list. MRI/CT billed per body part (max 3): 2nd part 75%, 3rd part 50%. Prices are public-hospital ceilings.' },
    { city: '广州', cityEn: 'Guangzhou', desc: '2024 年 12 月 30 日大幅调价，13 项检查平均下降约 15.7%；MRI 1.5T+ 由 ¥840 降至 ¥628，PET/CT 由 ¥6,375 降至 ¥5,599。', descEn: 'Major adjustment on 30 Dec 2024: 13 items cut ~15.7% on average; MRI 1.5T+ from ¥840 to ¥628, PET/CT from ¥6,375 to ¥5,599.' }
  ],

  // Three-city examination price comparison (CNY). Columns: Beijing / Shanghai / Guangzhou.
  groups: [
    {
      id: 'imaging', name: '医学影像检查', nameEn: 'Imaging Examinations',
      rows: [
        { name: 'CT 平扫（单部位）', nameEn: 'CT Scan (single part)', bj: '¥280–350', sh: '¥300–380', gz: '¥260–320' },
        { name: 'CT 增强扫描', nameEn: 'Contrast-enhanced CT', bj: '¥450–550', sh: '¥480–600', gz: '¥420–520' },
        { name: '磁共振 MRI（1.5T+，单部位）', nameEn: 'MRI (1.5T+, single part)', bj: '¥680–800', sh: '¥720–850', gz: '¥628' },
        { name: '磁共振增强', nameEn: 'Contrast-enhanced MRI', bj: '¥900–1100', sh: '¥950–1200', gz: '¥850–1000' },
        { name: 'PET/CT（全身）', nameEn: 'PET/CT (whole body)', bj: '¥6500–7500', sh: '¥7000–8000', gz: '¥5599' },
        { name: 'X 线摄影', nameEn: 'X-Ray', bj: '¥60–100', sh: '¥70–120', gz: '¥50–90' },
        { name: 'B 型超声', nameEn: 'Ultrasound (B-scan)', bj: '¥80–150', sh: '¥100–180', gz: '¥70–140' },
        { name: '彩色多普勒超声', nameEn: 'Color Doppler Ultrasound', bj: '¥150–250', sh: '¥180–300', gz: '¥130–220' }
      ],
      note: { zh: '国家医保局放射检查类立项指南落地后，部分省份 CT 由 300 多元降至约 200 元、MRI 由 600 多元降至约 500 元。普通 CT 不再按设备排数收费，仅对层厚 <2mm 的薄层扫描设加收项。', en: 'After the NHSA imaging guideline, some provinces cut CT from ~¥300 to ~¥200 and MRI from ~¥600 to ~¥500. Standard CT is no longer billed by scanner rows; a surcharge applies only for <2mm thin-slice scans.' }
    },
    {
      id: 'lab', name: '实验室检验', nameEn: 'Laboratory Tests',
      rows: [
        { name: '血常规', nameEn: 'Complete Blood Count', bj: '¥25–35', sh: '¥30–40', gz: '¥20–30' },
        { name: '肝功能', nameEn: 'Liver Function Panel', bj: '¥80–120', sh: '¥100–150', gz: '¥70–110' },
        { name: '肾功能', nameEn: 'Kidney Function Panel', bj: '¥60–90', sh: '¥70–100', gz: '¥50–80' },
        { name: '血糖', nameEn: 'Blood Glucose', bj: '¥8–15', sh: '¥10–18', gz: '¥6–12' },
        { name: '糖化血红蛋白 HbA1c', nameEn: 'HbA1c', bj: '¥30', sh: '¥35–45', gz: '¥25–35' },
        { name: '血脂', nameEn: 'Lipid Panel', bj: '¥50–80', sh: '¥60–90', gz: '¥45–70' },
        { name: '甲状腺功能', nameEn: 'Thyroid Function', bj: '¥150–250', sh: '¥180–280', gz: '¥130–220' },
        { name: '肿瘤标志物（CEA、AFP）', nameEn: 'Tumor Markers (CEA, AFP)', bj: '¥80–150', sh: '¥100–180', gz: '¥70–130' },
        { name: '尿常规', nameEn: 'Urinalysis', bj: '¥15–25', sh: '¥18–30', gz: '¥12–20' }
      ],
      note: { zh: '国家医保局治理后，男性五项肿瘤标志物由 ¥500 降至 ¥220，糖类抗原单项由 ¥127 降至 ¥50。联检指标越多折扣越大（≤5 项按 80%、≤10 项按 70%、>10 项按 60% 计价）。', en: 'After NHSA price governance, the 5-item male tumor marker panel dropped from ¥500 to ¥220 and single tumor markers from ¥127 to ¥50. Multi-item panels are discounted (≤5 items 80%, ≤10 items 70%, >10 items 60%).' }
    },
    {
      id: 'cardiac', name: '心脏检查', nameEn: 'Cardiac Examinations',
      rows: [
        { name: '心电图', nameEn: 'ECG (Electrocardiogram)', bj: '¥20–40', sh: '¥25–50', gz: '¥18–35' },
        { name: '24 小时动态心电图（Holter）', nameEn: '24h Holter Monitor', bj: '¥180–280', sh: '¥200–320', gz: '¥160–250' },
        { name: '心脏彩超', nameEn: 'Echocardiogram', bj: '¥200–350', sh: '¥250–400', gz: '¥180–300' },
        { name: '心脏磁共振', nameEn: 'Cardiac MRI', bj: '¥1200–1800', sh: '¥1400–2000', gz: '¥1100–1600' },
        { name: '冠脉 CT 血管成像', nameEn: 'Coronary CT Angiography', bj: '¥800–1200', sh: '¥900–1400', gz: '¥750–1100' }
      ],
      note: null
    },
    {
      id: 'endoscopy', name: '内窥镜检查', nameEn: 'Endoscopy',
      rows: [
        { name: '胃镜', nameEn: 'Gastroscopy', bj: '¥250–400', sh: '¥300–500', gz: '¥220–380' },
        { name: '肠镜', nameEn: 'Colonoscopy', bj: '¥350–550', sh: '¥400–650', gz: '¥320–500' },
        { name: '无痛胃镜（含麻醉）', nameEn: 'Painless Gastroscopy (with anesthesia)', bj: '¥600–900', sh: '¥700–1100', gz: '¥550–850' },
        { name: '无痛肠镜（含麻醉）', nameEn: 'Painless Colonoscopy', bj: '¥750–1100', sh: '¥850–1300', gz: '¥680–1000' }
      ],
      note: null
    }
  ],

  // Basic medical service prices from official provincial / hospital price lists (2026).
  services: [
    {
      id: 'consult', name: '诊查费', nameEn: 'Consultation Fees',
      rows: [
        { name: '普通门诊诊查费', nameEn: 'General outpatient consultation', price: '¥9–25', unit: '次', unitEn: 'visit', note: '江苏 ¥12、广州 ¥25、安徽 ¥9、浙江 ¥15', noteEn: 'Jiangsu ¥12, Guangzhou ¥25, Anhui ¥9, Zhejiang ¥15' },
        { name: '副主任医师门诊（加收）', nameEn: 'Associate chief physician (surcharge)', price: '¥9–15', unit: '次', unitEn: 'visit', note: '', noteEn: '' },
        { name: '主任医师门诊（加收）', nameEn: 'Chief physician (surcharge)', price: '¥14–15', unit: '次', unitEn: 'visit', note: '', noteEn: '' },
        { name: '急诊诊查费', nameEn: 'Emergency consultation', price: '¥18–25', unit: '次', unitEn: 'visit', note: '', noteEn: '' },
        { name: '住院诊查费', nameEn: 'Inpatient consultation', price: '¥22–24', unit: '日', unitEn: 'day', note: '', noteEn: '' }
      ]
    },
    {
      id: 'bed', name: '床位费', nameEn: 'Bed Fees',
      rows: [
        { name: '三人间', nameEn: '3-bed room', price: '¥37–69', unit: '床·日', unitEn: 'bed/day', note: '广东最高限价 ¥69；江苏 ¥50、浙江 ¥40、安徽 ¥37', noteEn: 'Guangdong ceiling ¥69; Jiangsu ¥50, Zhejiang ¥40, Anhui ¥37' },
        { name: '多人间', nameEn: 'Multi-bed room', price: '¥28–56', unit: '床·日', unitEn: 'bed/day', note: '广东最高限价 ¥56', noteEn: 'Guangdong ceiling ¥56' },
        { name: '双人间', nameEn: '2-bed room', price: '¥47–95', unit: '床·日', unitEn: 'bed/day', note: '广东最高限价 ¥90；江苏 ¥70–95', noteEn: 'Guangdong ceiling ¥90; Jiangsu ¥70–95' },
        { name: '监护病房', nameEn: 'ICU / monitoring ward', price: '¥80', unit: '床·日', unitEn: 'bed/day', note: '江苏 ¥80', noteEn: 'Jiangsu ¥80' },
        { name: '单人间 / 特需病房', nameEn: 'Single / VIP room', price: '市场调节价', unit: '床·日', unitEn: 'bed/day', note: '¥110 起；特需 ¥360–1000+，由医院自主定价', noteEn: 'From ¥110; VIP ¥360–1000+, hospital-set market price' }
      ]
    },
    {
      id: 'nursing', name: '护理费', nameEn: 'Nursing Fees',
      rows: [
        { name: '特级护理', nameEn: 'Special-grade nursing', price: '¥150–160', unit: '日', unitEn: 'day', note: '6 周岁及以下儿童加收 30%', noteEn: '+30% for children aged 6 and under' },
        { name: '一级护理', nameEn: 'Grade I nursing', price: '¥54–65', unit: '日', unitEn: 'day', note: '', noteEn: '' },
        { name: '二级护理', nameEn: 'Grade II nursing', price: '¥25–30', unit: '日', unitEn: 'day', note: '', noteEn: '' },
        { name: '三级护理', nameEn: 'Grade III nursing', price: '¥18–22', unit: '日', unitEn: 'day', note: '', noteEn: '' }
      ]
    },
    {
      id: 'procedures', name: '常见治疗操作', nameEn: 'Common Procedures',
      rows: [
        { name: '静脉输液', nameEn: 'Intravenous infusion', price: '¥10–11', unit: '次', unitEn: 'time', note: '', noteEn: '' },
        { name: '肌肉注射', nameEn: 'Intramuscular injection', price: '¥2.9–5', unit: '次', unitEn: 'time', note: '', noteEn: '' },
        { name: '清创缝合（中）', nameEn: 'Wound suturing (medium)', price: '¥72', unit: '次', unitEn: 'time', note: '6 周岁及以下儿童加收 ¥22', noteEn: '+¥22 for children aged 6 and under' },
        { name: '换药（中）', nameEn: 'Dressing change (medium)', price: '¥13–27', unit: '次', unitEn: 'time', note: '', noteEn: '' },
        { name: '氧气吸入', nameEn: 'Oxygen inhalation', price: '¥4', unit: '小时', unitEn: 'hour', note: '每天不超过 ¥65', noteEn: 'Max ¥65 per day' }
      ]
    }
  ],

  sources: [
    { label: '国家医疗保障局（立项指南与价格治理）', labelEn: 'NHSA – pricing guidelines & governance', url: 'https://www.nhsa.gov.cn/' },
    { label: '中国政府网：放射检查收费新规', labelEn: 'Gov.cn – imaging pricing rules', url: 'https://www.gov.cn/lianbo/bumen/202411/content_6988439.htm' },
    { label: '江苏省人民医院医疗服务价格公示', labelEn: 'Jiangsu Provincial People’s Hospital price list', url: 'https://www.jsph.org.cn/info/1053/56671.htm' },
    { label: '浙江大学医学院附属妇产科医院价格公示', labelEn: "Zhejiang University Women's Hospital price list", url: 'https://www.womanhospital.cn/' },
    { label: '广东省医疗保障局价格查询', labelEn: 'Guangdong Healthcare Security Administration', url: 'https://hsa.gd.gov.cn/' },
    { label: '马鞍山市博望区 2026 年医疗服务价目表', labelEn: 'Bowang District 2026 medical service price list', url: 'https://www.masbwq.gov.cn/xxgk/openness/detail/content/6ab226e98866888a418b4567.html' }
  ]
};
