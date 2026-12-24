import { NewsCategory } from '../types/blog';

export interface GeminiModelInfo {
  id: string;
  label: string;
  useCase: string;
  tier: 'safe' | 'moderate' | 'heavy';
  tierLabel: string;
  supportsArticleGen: boolean;
  category: 'text' | 'tts' | 'embedding';
}

export const GEMINI_MODELS: GeminiModelInfo[] = [
  {
    id: 'gemini-3.5-flash-lite',
    label: 'gemini-3.5-flash-lite',
    useCase: 'ওয়েব টুলস, দ্রুত নিউজ ও অনুবাদ — অটো-পোস্টের জন্য সেরা',
    tier: 'safe',
    tierLabel: '🟢 সবচেয়ে নিরাপদ (কম খরচ)',
    supportsArticleGen: true,
    category: 'text',
  },
  {
    id: 'gemini-3.1-flash-lite',
    label: 'gemini-3.1-flash-lite',
    useCase: 'হালকা জেনারেশন ও দ্রুত প্রসেসিং — বেশি রিকোয়েস্ট পাঠানো যায়',
    tier: 'safe',
    tierLabel: '🟢 সবচেয়ে নিরাপদ (কম খরচ)',
    supportsArticleGen: true,
    category: 'text',
  },
  {
    id: 'gemini-flash-lite-latest',
    label: 'gemini-flash-lite-latest',
    useCase: 'দৈনন্দিন দ্রুতগতির সাধারণ কাজ ও একটানা ব্যবহারের জন্য নিরাপদ',
    tier: 'safe',
    tierLabel: '🟢 কম খরচ',
    supportsArticleGen: true,
    category: 'text',
  },
  {
    id: 'gemini-helium',
    label: 'gemini-helium',
    useCase: 'ডিফল্ট দ্রুত ফ্ল্যাশ মডেল — Google Search গ্রাউন্ডিং ও SEO খবরের জন্য চমৎকার',
    tier: 'safe',
    tierLabel: '🟢 প্রস্তাবিত (সার্চ গ্রাউন্ডেড)',
    supportsArticleGen: true,
    category: 'text',
  },
  {
    id: 'gemini-3.5-flash',
    label: 'gemini-3.5-flash',
    useCase: 'বড় আর্টিকেল ও গভীর কনটেন্ট তৈরি (বড় প্রম্পটে লিমিট দ্রুত কাটে)',
    tier: 'moderate',
    tierLabel: '🟡 মাঝারি খরচ',
    supportsArticleGen: true,
    category: 'text',
  },
  {
    id: 'gemini-3-flash-preview',
    label: 'gemini-3-flash-preview',
    useCase: 'সাধারণ বিশ্লেষণ, নিউজ রাইটিং ও হালকা কোডিং',
    tier: 'moderate',
    tierLabel: '🟡 মাঝারি খরচ',
    supportsArticleGen: true,
    category: 'text',
  },
  {
    id: 'gemini-3.7-flash',
    label: 'gemini-3.7-flash',
    useCase: 'জটিল লজিক ও বড় সমস্যা সমাধান (ঘনঘন চালালে দ্রুত কোটা শেষ হয়)',
    tier: 'heavy',
    tierLabel: '🔴 বেশি খরচ (ঝুঁকি বেশি)',
    supportsArticleGen: true,
    category: 'text',
  },
  {
    id: 'gemini-3.6-flash',
    label: 'gemini-3.6-flash',
    useCase: 'অ্যাডভান্সড কোডিং ও বড় ডেটা প্রসেসিং (দ্রুত কোটা শেষ হয়)',
    tier: 'heavy',
    tierLabel: '🔴 বেশি খরচ (ঝুঁকি বেশি)',
    supportsArticleGen: true,
    category: 'text',
  },
  {
    id: 'gemini-3.8-flash-lite-tts',
    label: 'gemini-3.8-flash-lite-tts',
    useCase: 'দ্রুত ভয়েস/অডিও (TTS) তৈরি (অডিও টুল — আর্টিকেল লেখার জন্য নয়)',
    tier: 'moderate',
    tierLabel: '🟡 মাঝারি খরচ (TTS)',
    supportsArticleGen: false,
    category: 'tts',
  },
  {
    id: 'gemini-3.8-flash-tts',
    label: 'gemini-3.8-flash-tts',
    useCase: 'স্টুডিও কোয়ালিটি স্পষ্ট ভয়েস তৈরি (অডিও টুল — বেশি কোটা খায়)',
    tier: 'heavy',
    tierLabel: '🔴 বেশি খরচ (TTS)',
    supportsArticleGen: false,
    category: 'tts',
  },
  {
    id: 'text-embedding-004',
    label: 'text-embedding-004',
    useCase: 'ভেক্টর তৈরি ও ডকুমেন্ট সার্চ (RAG) — প্রচুর ফ্রি কোটা',
    tier: 'safe',
    tierLabel: '🟢 অত্যন্ত নিরাপদ (Embedding)',
    supportsArticleGen: false,
    category: 'embedding',
  },
];

export const ARTICLE_CAPABLE_MODEL_IDS = GEMINI_MODELS.filter((m) => m.supportsArticleGen).map(
  (m) => m.id
);

export const US_PEAK_TIME_PRESETS: Array<{
  id: string;
  label: string;
  hourEt: number;
  minuteEt: number;
  note: string;
}> = [
  {
    id: 'ny-morning',
    label: '7:00 AM ET (Morning Peak)',
    hourEt: 7,
    minuteEt: 0,
    note: 'NY commute & 12:00 PM London',
  },
  {
    id: 'us-lunch',
    label: '12:00 PM ET (Midday Peak)',
    hourEt: 12,
    minuteEt: 0,
    note: 'U.S. lunch break & 5:00 PM Europe',
  },
  {
    id: 'us-evening',
    label: '6:00 PM ET (Prime Time)',
    hourEt: 18,
    minuteEt: 0,
    note: 'East Coast evening & 3:00 PM West Coast',
  },
  {
    id: 'us-night',
    label: '9:00 PM ET (Late U.S. Peak)',
    hourEt: 21,
    minuteEt: 0,
    note: 'High mobile scroll across U.S. time zones',
  },
];

export function formatUtcCronFromEt(hourEt: number, minuteEt: number): string {
  // Approximate EST offset (+5h UTC); note DST shifts 1 hour earlier in summer
  const utcHour = (hourEt + 5) % 24;
  return `${minuteEt} ${utcHour} * * *`;
}

export const FALLBACK_PHOTO_COVERS: Record<Exclude<NewsCategory, 'Top Stories'>, string> = {
  'U.S. News': '/images/news_clean_energy_1798134242198.jpg',
  World: '/images/news_europe_central_bank_1798137056043.jpg',
  Business: '/images/hero_us_economy_1798134244201.jpg',
  'Tech & AI': '/images/news_eu_ai_governance_1798137056796.jpg',
  Politics: '/images/news_capitol_diplomacy_1798134241853.jpg',
  Science: '/images/news_space_satellites_1798137060527.jpg',
  Health: '/images/news_health_biotech_1798137055488.jpg',
  Entertainment: '/images/news_hollywood_streaming_1798137056481.jpg',
};
