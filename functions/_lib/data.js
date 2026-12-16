// Data access for Cloudflare Pages Functions.
// JSON is bundled into the Worker via ESM imports (no filesystem in Workers).
import hospitalsData from '../../data/hospitals.json';
import departmentsData from '../../data/departments.json';
import doctorsData from '../../data/doctors.json';
import reviewsData from '../../data/reviews.json';
import faqsData from '../../data/faqs.json';
import newsData from '../../data/news.json';
import specialtyRankingsData from '../../data/specialty-rankings.json';
import kbData from '../../data/kb.json';

const STORES = {
  hospitals: hospitalsData,
  departments: departmentsData,
  doctors: doctorsData,
  reviews: reviewsData,
  faqs: faqsData,
  news: newsData,
  'specialty-rankings': specialtyRankingsData,
  kb: kbData
};

export function readJSON(name) {
  return Array.isArray(STORES[name]) ? STORES[name] : [];
}

// Workers have no writable filesystem. Write operations are disabled in the
// static deployment; the public site is read-only. Admin CRUD/review posting
// are rejected explicitly rather than silently failing.
export function writeJSON() {
  throw new Error('WRITE_DISABLED');
}
