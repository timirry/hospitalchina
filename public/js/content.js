// Shared long-form content: treatment journey, why China, and alliance intro.
// bilingual (zh/en); other languages fall back to English, same as the FAQ data.
const SITE_CONTENT = {
  zh: {
    alliance: {
      name: '中国国际医院联盟',
      nameEn: 'China International Hospital Alliance',
      intro: '中国国际医院联盟联合全国顶级医院与权威专家，为海外患者提供全面、贴心、高性价比、放心的一条龙服务。从病情评估、专家匹配、来华就医到康复归国，我们全程陪同，让每一次求医都安心、透明、高效。',
      mission: '让全球患者便捷地获得中国顶级医疗资源，用专业与温度守护每一次托付。',
      values: [
        { icon: '🎯', title: '专业评估', desc: '由医学顾问团队评估病情，精准匹配最合适的医院与专家，不盲目推荐。' },
        { icon: '🤝', title: '全程陪诊', desc: '国内陪诊师先行沟通、来华全程陪同，跨语言、跨流程无缝衔接。' },
        { icon: '💎', title: '高性价比', desc: '依托中国优质医疗资源，以远低于欧美的费用获得世界级诊疗。' },
        { icon: '🛡️', title: '放心透明', desc: '费用、方案、流程全部事前告知，患者知情决策，无任何隐藏收费。' }
      ]
    },
    journey: {
      title: '来华就医 · 八步一站式流程',
      subtitle: '从首次咨询到康复归国，每一步都由专业团队陪同，透明、高效、安心。',
      steps: [
        {
          icon: '📋', title: '第一步 · 了解患者情况', en: 'Step 1 · Case Review',
          lead: '免费初评，厘清病情与就医目标',
          points: ['提交病历、影像资料、诊断报告与治疗史', '医学顾问团队评估病情复杂度与紧迫程度', '明确可行的治疗方向与大致预算区间', '全程保密，仅用于医疗评估']
        },
        {
          icon: '🎯', title: '第二步 · 匹配推荐专家', en: 'Step 2 · Expert Matching',
          lead: '基于全国顶级医院与专家资源库精准匹配',
          points: ['按专科声誉、医生专长与病情匹配度筛选', '提供 2–3 位候选专家与医院对比建议', '标注各医院国际患者服务与语言支持能力', '由患者自主选择，绝不硬性指定']
        },
        {
          icon: '🤝', title: '第三步 · 陪诊师先行到院', en: 'Step 3 · On-site Pre-consultation',
          lead: '国内陪诊师替海外患者先到医院沟通',
          points: ['携带完整资料与专家助理当面沟通', '确认排期、检查项目、费用与接诊流程', '核实国际患者绿色通道与翻译安排', '患者无需盲目前往，省去反复奔波']
        },
        {
          icon: '📊', title: '第四步 · 反馈就医方案', en: 'Step 4 · Care Plan Feedback',
          lead: '依据预诊结果，客观反馈是否需来华',
          points: ['汇总预诊意见与专家初步判断', '明确是否需要来华进一步检查或治疗', '给出预估费用、疗程与住院周期', '如无需来华，提供本地可行的替代建议']
        },
        {
          icon: '🛂', title: '第五步 · 签证与行前准备', en: 'Step 5 · Visa & Pre-travel',
          lead: '一站式协助签证与行前事宜',
          points: ['协助准备 S2 医疗签证邀请函与材料清单', '病历与诊断报告专业翻译', '确认保险、付款方式与行程时间', '提供出行清单与注意事项指引']
        },
        {
          icon: '🚀', title: '第六步 · 接机与住宿安排', en: 'Step 6 · Pickup & Lodging',
          lead: '落地即享贴心接待',
          points: ['机场接机与专车送达医院或住处', '协助安排医院附近住宿或康复公寓', '协助办理电话卡、就诊卡等落地事项', '陪诊师对接，确保无缝衔接就医']
        },
        {
          icon: '🏥', title: '第七步 · 在华就医全程陪诊', en: 'Step 7 · Treatment & Companion',
          lead: '专家诊疗与全程陪同',
          points: ['专业陪诊师陪同挂号、检查与面诊', '医学翻译确保医患沟通准确无误', '协调治疗、取药、住院与康复指导', '随时同步进展给患者及家属']
        },
        {
          icon: '✈️', title: '第八步 · 康复归国与随访', en: 'Step 8 · Recovery & Follow-up',
          lead: '归国不中断，持续跟进康复',
          points: ['病历、处方与费用清单翻译整理', '协助准备保险理赔所需材料', '安排回国后远程随访与复查', '长期健康管理与二次就医绿色通道']
        }
      ]
    },
    advantages: {
      title: '为什么选择到中国看病？',
      subtitle: '顶级专家、世界级技术、高性价比与一站式服务，让中国成为全球患者的优选之地。',
      items: [
        { icon: '🏆', title: '世界级专家与技术', desc: '中国顶级医院在肿瘤、器官移植、骨科、眼科等领域居世界前列，复旦排行榜权威可查。' },
        { icon: '💰', title: '高性价比', desc: '在同等诊疗质量下，费用通常仅为欧美国家的几分之一，无需承担高昂医疗支出。' },
        { icon: '⚡', title: '预约快、等待短', desc: '国际患者绿色通道优先安排专家面诊与检查，避免欧美常见的数月排队等待。' },
        { icon: '🌐', title: '一站式国际服务', desc: '英文服务、国际保险直付、专业医学翻译与陪诊，覆盖就医全流程。' },
        { icon: '🌿', title: '中西医结合康复', desc: '现代医学与中医康复相结合，为复杂疾病提供多元化诊疗方案。' },
        { icon: '🛡️', title: '放心透明的流程', desc: '费用事前告知、方案充分沟通、全程陪诊陪同，让海外患者安心就医。' }
      ]
    }
  },
  en: {
    alliance: {
      name: 'China International Hospital Alliance',
      nameEn: 'China International Hospital Alliance',
      intro: 'The China International Hospital Alliance unites China\'s top hospitals and leading experts to provide overseas patients with comprehensive, caring, cost-effective and trustworthy one-stop services. From case assessment and expert matching to treatment in China and recovery at home, we accompany you every step of the way — making every medical journey reassuring, transparent and efficient.',
      mission: 'To give patients worldwide seamless access to China\'s top medical resources, safeguarding every trust with professionalism and care.',
      values: [
        { icon: '🎯', title: 'Professional Assessment', desc: 'Our medical advisors evaluate each case and match the right hospital and expert — never one-size-fits-all.' },
        { icon: '🤝', title: 'Full Journey Companion', desc: 'Local patient liaisons coordinate on-site first, then accompany you throughout your visit across languages and processes.' },
        { icon: '💎', title: 'Cost-Effective', desc: 'Access world-class care at a fraction of Western costs through China\'s high-quality medical resources.' },
        { icon: '🛡️', title: 'Trustworthy & Transparent', desc: 'All costs, plans and processes are explained upfront. You decide with full information — no hidden fees, ever.' }
      ]
    },
    journey: {
      title: 'Your Medical Journey · 8-Step One-Stop Process',
      subtitle: 'From your first inquiry to recovery at home, a professional team accompanies every step — transparent, efficient and reassuring.',
      steps: [
        {
          icon: '📋', title: 'Step 1 · Case Review', en: 'Step 1 · Case Review',
          lead: 'Free initial assessment to understand your condition and goals',
          points: ['Submit medical records, imaging, diagnosis reports and treatment history', 'Medical advisors assess complexity and urgency', 'Clarify feasible treatment directions and an indicative budget', 'All information kept confidential, used only for assessment']
        },
        {
          icon: '🎯', title: 'Step 2 · Expert Matching', en: 'Step 2 · Expert Matching',
          lead: 'Precise matching from our network of top hospitals and experts',
          points: ['Screen by specialty reputation, doctor expertise and case fit', 'Provide 2–3 candidate experts and hospital comparisons', 'Note each hospital\'s international services and language support', 'You choose freely — never assigned']
        },
        {
          icon: '🤝', title: 'Step 3 · On-site Pre-consultation', en: 'Step 3 · On-site Pre-consultation',
          lead: 'A local patient liaison visits the hospital on your behalf first',
          points: ['Discuss your complete records face-to-face with specialist assistants', 'Confirm scheduling, tests, costs and international patient procedures', 'Verify fast-track channels and interpreter arrangements', 'No blind travel — avoid repeated back-and-forth']
        },
        {
          icon: '📊', title: 'Step 4 · Care Plan Feedback', en: 'Step 4 · Care Plan Feedback',
          lead: 'Objective feedback on whether you need to travel to China',
          points: ['Summarize pre-consultation findings and expert views', 'Clarify whether further tests or treatment in China are needed', 'Provide estimated costs, treatment course and hospital stay', 'If travel is unnecessary, suggest viable local alternatives']
        },
        {
          icon: '🛂', title: 'Step 5 · Visa & Pre-travel', en: 'Step 5 · Visa & Pre-travel',
          lead: 'One-stop assistance with visas and travel preparation',
          points: ['Help prepare S2 medical visa invitation letters and document checklists', 'Professional translation of medical records and diagnoses', 'Confirm insurance, payment methods and travel timing', 'Provide a packing list and travel tips']
        },
        {
          icon: '🚀', title: 'Step 6 · Pickup & Lodging', en: 'Step 6 · Pickup & Lodging',
          lead: 'Caring reception the moment you land',
          points: ['Airport pickup and private transfer to hospital or residence', 'Assist with nearby accommodation or recovery apartments', 'Help set up SIM cards, hospital registration cards and essentials', 'Liaison handoff for a seamless start to care']
        },
        {
          icon: '🏥', title: 'Step 7 · Treatment & Companion', en: 'Step 7 · Treatment & Companion',
          lead: 'Expert care with full companion support',
          points: ['Liaison accompanies registration, tests and specialist consultations', 'Medical interpreters ensure accurate doctor–patient communication', 'Coordinate treatment, medication, hospitalization and rehab guidance', 'Keep you and your family updated throughout']
        },
        {
          icon: '✈️', title: 'Step 8 · Recovery & Follow-up', en: 'Step 8 · Recovery & Follow-up',
          lead: 'Care continues after you return home',
          points: ['Translate and organize medical records, prescriptions and bills', 'Prepare documents for insurance claims', 'Arrange remote follow-ups and re-examinations', 'Long-term health management and fast-track for return visits']
        }
      ]
    },
    advantages: {
      title: 'Why Choose China for Medical Treatment?',
      subtitle: 'Top experts, world-class technology, great value and one-stop service make China a leading choice for global patients.',
      items: [
        { icon: '🏆', title: 'World-Class Experts & Technology', desc: 'China\'s top hospitals lead globally in oncology, organ transplantation, orthopedics and ophthalmology, with authoritative Fudan rankings.' },
        { icon: '💰', title: 'Excellent Value', desc: 'At comparable quality, costs are often a fraction of Western countries — world-class care without overwhelming expense.' },
        { icon: '⚡', title: 'Fast Access, Short Waits', desc: 'International patient fast-track prioritizes specialist appointments and tests, avoiding months-long Western waiting lists.' },
        { icon: '🌐', title: 'One-Stop International Service', desc: 'English-speaking support, direct insurance billing, professional medical interpreters and companions across the entire journey.' },
        { icon: '🌿', title: 'Integrated Chinese & Western Rehab', desc: 'Modern medicine combined with Traditional Chinese Medicine rehabilitation offers diverse options for complex conditions.' },
        { icon: '🛡️', title: 'Transparent, Trustworthy Process', desc: 'Costs explained upfront, plans fully discussed and companions throughout — so overseas patients can treat with confidence.' }
      ]
    }
  }
};

function siteContent() {
  return SITE_CONTENT[currentLang] || SITE_CONTENT.en;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { SITE_CONTENT };
