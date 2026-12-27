export type NewsCategory =
  | 'Top Stories'
  | 'U.S. News'
  | 'World'
  | 'Business'
  | 'Tech & AI'
  | 'Politics'
  | 'Science'
  | 'Health'
  | 'Entertainment';

export interface GroundedSource {
  url: string;
  title: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  pullQuote?: string;
  category: Exclude<NewsCategory, 'Top Stories'>;
  author: string;
  readTime: string;
  coverImage: string;
  coverCaption?: string;
  tags: string[];
  status: 'published' | 'draft';
  isFeatured?: boolean;
  isBreaking?: boolean;
  isAiGenerated?: boolean;
  sources?: GroundedSource[];
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  views: number;
  publishedAt: string; // ISO string
  updatedAt?: string;
}

export interface VideoBriefing {
  id: string;
  title: string;
  youtubeId: string;
  description: string;
  category: Exclude<NewsCategory, 'Top Stories'>;
  duration: string;
  channelName: string;
  publishedAt: string;
  views: number;
}

export interface SiteBranding {
  siteName: string;
  agencyName: string;
  tagline: string;
  logoDataUrl: string; // Uploaded data URL or external https URL
  accentColor: string;
  twitterHandle: string;
  youtubeChannelUrl: string;
  contactEmail: string;
  footerCopyright: string;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  canonicalBaseUrl: string;
  googleSiteVerification: string;
  ogImageUrl: string;
  robotsIndex: boolean;
}

export interface AdSettings {
  adsEnabled: boolean;
  network: 'adsterra' | 'adsense' | 'both';
  // Google AdSense
  adsensePublisherId: string;
  headerSlotId: string;
  inArticleSlotId: string;
  sidebarSlotId: string;
  footerSlotId: string;
  // Adsterra (Direct/Smartlink, Native Banner, Social Bar, sandboxed HTTPS banner URLs)
  adsterraDirectLink: string;
  adsterraNativeScriptSrc?: string;
  adsterraNativeContainerId?: string;
  adsterraSocialBarSrc?: string;
  adsterraHeaderBannerUrl: string;
  adsterraInArticleBannerUrl: string;
  adsterraSidebarBannerUrl: string;
  adsterraFooterBannerUrl: string;
}

export interface AutomationSettings {
  autoPostEnabled: boolean;
  intervalMinutes: number;
  defaultCategory: Exclude<NewsCategory, 'Top Stories'>;
  defaultTone: 'Breaking News' | 'In-Depth Analysis' | 'Explainer';
  selectedModel?: string;
  scheduleEnabled?: boolean;
  scheduleHourEt?: number; // 0-23 in America/New_York
  scheduleMinuteEt?: number; // 0-59
  schedulePostsPerRun?: number;
  useGeneratedCoverArt?: boolean;
  lastScheduledDateEt?: string;
  topicQueue: string[];
  lastRunAt?: string;
}

export interface AnalyticsEvent {
  id: string;
  sessionId: string;
  path: string;
  articleTitle?: string;
  device: 'Desktop' | 'Mobile' | 'Tablet';
  browser: string;
  country: string;
  region: string;
  city?: string;
  referrer: string;
  timestamp: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'admin' | 'reader';
  savedArticleIds: string[];
  createdAt: string;
  lastLoginAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
  source?: string;
}

export interface ArticleComment {
  id: string;
  postId: string;
  userId: string;
  authorName: string;
  text: string;
  createdAt: string;
}
