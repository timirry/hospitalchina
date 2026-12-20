// Public hospital price reference data for hospitalchina.org.
// All prices are approximate reference values in US dollars (USD), converted
// from official published price lists. Sources (accessed 2026-12):
//  - China National Healthcare Security Administration (NHSA), nhsa.gov.cn
//  - Beijing / Shanghai / Guangzhou Healthcare Security Administrations
//  - Jiangsu Provincial People's Hospital price disclosure
//  - Zhejiang University Women's Hospital price disclosure
//  - Guangdong / Anhui / Shandong provincial medical service price lists
// For reference only — confirm actual charges with the treating hospital.
const PRICE_DATA = {
  meta: {
    updated: 'December 2026',
    notice: 'Prices are approximate reference ranges in US dollars, compiled from official government and hospital price lists. Actual charges vary by hospital level, equipment, region and item, and are usually lower. VIP services are market-priced and not included. This table is for reference only — please confirm with the treating hospital. Insurance reimbursement varies by region and is not reflected here.'
  },

  cityRules: [
    { city: 'Beijing', desc: 'Prices set by the Beijing Healthcare Security Administration and unified across public hospitals. Last adjusted November 2024; medical insurance covers most basic examinations.' },
    { city: 'Shanghai', desc: 'Per the 2024 Shanghai medical service price list. MRI and CT are billed per body part (maximum 3): the 2nd part at 75% and the 3rd at 50%. Listed prices are public-hospital ceilings.' },
    { city: 'Guangzhou', desc: 'Major adjustment effective 30 December 2024: 13 examination items reduced by an average of 15.7%. MRI 1.5T+ fell from $116 to $87; whole-body PET/CT from $884 to $777.' }
  ],

  // Three-city examination price comparison, all values in USD.
  groups: [
    {
      id: 'imaging', name: 'Imaging Examinations',
      rows: [
        { name: 'CT Scan (single part)', bj: '$38–48', sh: '$41–52', gz: '$36–44' },
        { name: 'Contrast-enhanced CT', bj: '$62–75', sh: '$66–82', gz: '$58–71' },
        { name: 'MRI (1.5T+, single part)', bj: '$93–110', sh: '$99–116', gz: '$87' },
        { name: 'Contrast-enhanced MRI', bj: '$123–150', sh: '$130–164', gz: '$116–137' },
        { name: 'PET/CT (whole body)', bj: '$890–1,027', sh: '$959–1,096', gz: '$777' },
        { name: 'X-Ray', bj: '$8–14', sh: '$10–16', gz: '$7–12' },
        { name: 'Ultrasound (B-scan)', bj: '$11–21', sh: '$14–25', gz: '$10–19' },
        { name: 'Color Doppler Ultrasound', bj: '$21–34', sh: '$25–41', gz: '$18–30' }
      ],
      note: 'After the NHSA imaging pricing guideline took effect, some provinces reduced standard CT to about $28 and MRI to about $70. Standard CT is no longer billed by scanner rows; a surcharge applies only for thin-slice scans under 2mm.'
    },
    {
      id: 'lab', name: 'Laboratory Tests',
      rows: [
        { name: 'Complete Blood Count', bj: '$3–5', sh: '$4–5', gz: '$3–4' },
        { name: 'Liver Function Panel', bj: '$11–16', sh: '$14–21', gz: '$10–15' },
        { name: 'Kidney Function Panel', bj: '$8–12', sh: '$10–14', gz: '$7–11' },
        { name: 'Blood Glucose', bj: '$1–2', sh: '$1–2', gz: '$1–2' },
        { name: 'HbA1c (Glycated Hemoglobin)', bj: '$4', sh: '$5–6', gz: '$3–5' },
        { name: 'Lipid Panel', bj: '$7–11', sh: '$8–12', gz: '$6–10' },
        { name: 'Thyroid Function', bj: '$21–34', sh: '$25–38', gz: '$18–30' },
        { name: 'Tumor Markers (CEA, AFP)', bj: '$11–21', sh: '$14–25', gz: '$10–18' },
        { name: 'Urinalysis', bj: '$2–3', sh: '$2–4', gz: '$2–3' }
      ],
      note: 'Following NHSA price governance, the five-item male tumor marker panel fell from $69 to $31 and single tumor markers from $18 to $7. Multi-item panels are discounted: 5 items or fewer at 80%, 10 or fewer at 70%, more than 10 at 60%.'
    },
    {
      id: 'cardiac', name: 'Cardiac Examinations',
      rows: [
        { name: 'ECG (Electrocardiogram)', bj: '$3–5', sh: '$3–7', gz: '$2–5' },
        { name: '24h Holter Monitor', bj: '$25–38', sh: '$27–44', gz: '$22–34' },
        { name: 'Echocardiogram', bj: '$27–48', sh: '$34–55', gz: '$25–41' },
        { name: 'Cardiac MRI', bj: '$164–247', sh: '$192–274', gz: '$151–219' },
        { name: 'Coronary CT Angiography', bj: '$110–164', sh: '$123–192', gz: '$103–151' }
      ],
      note: null
    },
    {
      id: 'endoscopy', name: 'Endoscopy',
      rows: [
        { name: 'Gastroscopy', bj: '$34–55', sh: '$41–68', gz: '$30–52' },
        { name: 'Colonoscopy', bj: '$48–75', sh: '$55–89', gz: '$44–68' },
        { name: 'Painless Gastroscopy (with anesthesia)', bj: '$82–123', sh: '$96–151', gz: '$75–116' },
        { name: 'Painless Colonoscopy (with anesthesia)', bj: '$103–151', sh: '$116–178', gz: '$93–137' }
      ],
      note: null
    }
  ],

  // Basic medical service prices converted to USD from official price lists (2026).
  services: [
    {
      id: 'consult', name: 'Consultation Fees',
      rows: [
        { name: 'General outpatient consultation', price: '$1–4', unit: 'visit', note: 'Jiangsu $1.7, Guangzhou $3.5, Anhui $1.3, Zhejiang $2.1' },
        { name: 'Associate chief physician (surcharge)', price: '$1–2', unit: 'visit', note: '' },
        { name: 'Chief physician (surcharge)', price: '$2', unit: 'visit', note: '' },
        { name: 'Emergency consultation', price: '$2.5–3.5', unit: 'visit', note: '' },
        { name: 'Inpatient consultation', price: '$3', unit: 'day', note: '' }
      ]
    },
    {
      id: 'bed', name: 'Bed Fees',
      rows: [
        { name: 'Three-bed room', price: '$5–10', unit: 'bed / day', note: 'Guangdong ceiling $9.5; Jiangsu $7, Zhejiang $5.5, Anhui $5' },
        { name: 'Multi-bed room', price: '$4–8', unit: 'bed / day', note: 'Guangdong ceiling $7.8' },
        { name: 'Two-bed room', price: '$6.5–13', unit: 'bed / day', note: 'Guangdong ceiling $12.5; Jiangsu $9.7–13' },
        { name: 'ICU / monitoring ward', price: '$11', unit: 'bed / day', note: 'Jiangsu $11' },
        { name: 'Single room / VIP ward', price: 'Market rate', unit: 'bed / day', note: 'From $15; VIP $50–140+, set by the hospital' }
      ]
    },
    {
      id: 'nursing', name: 'Nursing Fees',
      rows: [
        { name: 'Special-grade nursing', price: '$21–22', unit: 'day', note: '+30% for children aged 6 and under' },
        { name: 'Grade I nursing', price: '$7.5–9', unit: 'day', note: '' },
        { name: 'Grade II nursing', price: '$3.5–4', unit: 'day', note: '' },
        { name: 'Grade III nursing', price: '$2.5–3', unit: 'day', note: '' }
      ]
    },
    {
      id: 'procedures', name: 'Common Procedures',
      rows: [
        { name: 'Intravenous infusion', price: '$1.5', unit: 'time', note: '' },
        { name: 'Intramuscular injection', price: '$0.5', unit: 'time', note: '' },
        { name: 'Wound suturing (medium)', price: '$10', unit: 'time', note: '+$3 for children aged 6 and under' },
        { name: 'Dressing change (medium)', price: '$2–4', unit: 'time', note: '' },
        { name: 'Oxygen inhalation', price: '$0.6', unit: 'hour', note: 'Maximum $9 per day' }
      ]
    }
  ],

  sources: [
    { label: 'China National Healthcare Security Administration — pricing guidelines & governance', url: 'https://www.nhsa.gov.cn/' },
    { label: 'Gov.cn — new imaging examination pricing rules', url: 'https://www.gov.cn/lianbo/bumen/202411/content_6988439.htm' },
    { label: "Jiangsu Provincial People's Hospital — price disclosure", url: 'https://www.jsph.org.cn/info/1053/56671.htm' },
    { label: "Zhejiang University Women's Hospital — price disclosure", url: 'https://www.womanhospital.cn/' },
    { label: 'Guangdong Healthcare Security Administration — price enquiry', url: 'https://hsa.gd.gov.cn/' },
    { label: 'Bowang District 2026 medical service price list', url: 'https://www.masbwq.gov.cn/xxgk/openness/detail/content/6ab226e98866888a418b4567.html' }
  ]
};
