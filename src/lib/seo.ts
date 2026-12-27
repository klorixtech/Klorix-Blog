import { Article, NewsCategory, SeoSettings, SiteBranding, VideoBriefing } from '../types/blog';

export interface SeoPageContext {
  view?: string;
  category?: NewsCategory;
  videos?: VideoBriefing[];
  articles?: Article[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string) {
  if (typeof document === 'undefined') return;
  document.querySelectorAll(`meta[${attr}="${key}"]`).forEach((el) => el.remove());
}

function upsertCanonical(href: string) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function resolveAbsoluteUrl(baseUrl: string, maybeRelative?: string): string {
  if (!maybeRelative) return '';
  const trimmed = maybeRelative.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${baseUrl}${trimmed}`;
  return '';
}

const STATIC_VIEW_SEO: Record<string, { title: string; description: string; keywords: string }> = {
  videos: {
    title: 'Video Briefings — U.S., Europe & Global News',
    description:
      'Watch daily visual explainers on U.S. markets, Federal Reserve policy, European economics, and AI infrastructure from the Klorix Video Desk.',
    keywords: 'news videos, market briefings, tech explainers, Klorix Blog video desk',
  },
  about: {
    title: 'About Klorix Blog — Independent Newsroom by Klorix Tech',
    description:
      'Learn about Klorix Blog, an independent U.S., UK, and European digital newsroom operated by Klorix Tech.',
    keywords: 'about Klorix Blog, Klorix Tech, independent journalism, newsroom mission',
  },
  masthead: {
    title: 'Masthead & Editorial Team',
    description:
      'Meet the editorial desks, leadership, and ownership structure behind Klorix Blog and parent publisher Klorix Tech.',
    keywords: 'Klorix Blog masthead, editorial team, newsroom ownership, Klorix Tech',
  },
  editorial: {
    title: 'Editorial Policy & Standards',
    description:
      'Read our journalistic standards covering fact-checking, primary source attribution, AI transparency, and advertising independence.',
    keywords: 'editorial policy, journalism standards, fact checking, AI transparency',
  },
  corrections: {
    title: 'Corrections Policy & Fact-Checking',
    description:
      'How Klorix Blog reviews reader accuracy reports, verifies primary sources, and publishes transparent corrections.',
    keywords: 'corrections policy, fact checking, Klorix Blog accuracy log',
  },
  contact: {
    title: 'Contact & News Tips',
    description:
      'Submit editorial tips, article corrections, press releases, privacy inquiries, or advertising proposals to Klorix Blog and Klorix Tech.',
    keywords: 'contact Klorix Blog, news tips, press release, editorial desk',
  },
  privacy: {
    title: 'Privacy Policy (GDPR & CCPA)',
    description:
      'How Klorix Blog protects reader data under U.S. CCPA, UK GDPR, and European Union privacy standards.',
    keywords: 'privacy policy, GDPR, CCPA, Klorix Blog privacy',
  },
  terms: {
    title: 'Terms of Service',
    description:
      'Terms and conditions governing use of Klorix Blog articles, video briefings, comments, and reader accounts.',
    keywords: 'terms of service, Klorix Blog terms',
  },
  cookies: {
    title: 'Cookie Policy',
    description:
      'Information about essential cookies, analytics, and advertising controls on Klorix Blog.',
    keywords: 'cookie policy, consent preferences, Klorix Blog',
  },
  saved: {
    title: 'Saved Stories',
    description: 'Your personal reading queue of bookmarked Klorix Blog reports and analyses.',
    keywords: 'saved news stories, bookmarks, Klorix Blog',
  },
};

const CATEGORY_SEO: Record<string, { title: string; description: string }> = {
  'U.S. News': {
    title: 'U.S. News — National Headlines, Energy & Infrastructure',
    description:
      'Latest U.S. national news, state policy developments, clean energy expansion, and American infrastructure updates from Klorix Blog.',
  },
  World: {
    title: 'World & Europe News — Global Economy & Trade',
    description:
      'Independent coverage of European Central Bank policy, UK markets, diplomacy, and global supply chains from Klorix Blog.',
  },
  Business: {
    title: 'Business & Markets — Wall Street, Rates & Fintech',
    description:
      'Wall Street market analysis, Federal Reserve rate cycles, instant payments, and corporate capital strategy for U.S. and global readers.',
  },
  'Tech & AI': {
    title: 'Tech & AI — Cloud Infrastructure, Chips & Regulation',
    description:
      'Breaking reporting on AI data centers, EU AI Act compliance, enterprise software governance, and semiconductor supply chains.',
  },
  Politics: {
    title: 'Politics & Policy — Washington & Allied Trade',
    description:
      'Capitol Hill legislation, transatlantic trade frameworks, and regulatory developments shaping U.S. and European economies.',
  },
  Science: {
    title: 'Science & Space — Genomics, Launches & Discovery',
    description:
      'Evidence-backed reporting on commercial orbital launches, satellite broadband, biomedical research, and clean technology.',
  },
  Health: {
    title: 'Health & Biotech — Clinical Trials & Innovation',
    description:
      'Coverage of metabolic therapies, hospital diagnostics, FDA and EMA research milestones, and global healthcare trends.',
  },
  Entertainment: {
    title: 'Entertainment & Media — Streaming, Studios & Sports',
    description:
      'Industry reporting on Hollywood studios, streaming bundles, live sports rights, and transatlantic production economics.',
  },
};

export function applySeoMetadata(
  seo: SeoSettings,
  branding: SiteBranding,
  article?: Article | null,
  ctx?: SeoPageContext
) {
  if (typeof document === 'undefined') return;

  const baseUrl = (seo.canonicalBaseUrl || window.location.origin).replace(/\/$/, '');
  const siteName = branding.siteName || 'Klorix Blog';
  const agencyName = branding.agencyName || 'Klorix Tech';
  const defaultOgImage =
    resolveAbsoluteUrl(baseUrl, seo.ogImageUrl) ||
    `${baseUrl}/images/hero_us_economy_1798134244201.jpg`;

  let title = seo.metaTitle;
  let description = seo.metaDescription;
  let keywords = seo.metaKeywords;
  let canonical = `${baseUrl}/`;
  let ogImage = defaultOgImage;
  let robotsDirective = seo.robotsIndex
    ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    : 'noindex, nofollow';

  // Clear previous article-specific OG tags before re-evaluating
  removeMeta('property', 'article:published_time');
  removeMeta('property', 'article:modified_time');
  removeMeta('property', 'article:section');
  removeMeta('property', 'article:author');
  removeMeta('property', 'article:tag');

  if (ctx?.view === 'admin' || ctx?.view === 'saved') {
    robotsDirective = 'noindex, nofollow';
  }

  if (article) {
    title = `${article.seoTitle || article.title} | ${siteName}`;
    description = article.seoDescription || article.excerpt;
    keywords = article.seoKeywords || article.tags.join(', ');
    canonical = `${baseUrl}/?article=${encodeURIComponent(article.slug)}`;
    ogImage = resolveAbsoluteUrl(baseUrl, article.coverImage) || defaultOgImage;

    upsertMeta('property', 'article:published_time', article.publishedAt);
    upsertMeta('property', 'article:modified_time', article.updatedAt || article.publishedAt);
    upsertMeta('property', 'article:section', article.category);
    upsertMeta('property', 'article:author', article.author);
    article.tags.slice(0, 6).forEach((tag) => {
      const m = document.createElement('meta');
      m.setAttribute('property', 'article:tag');
      m.setAttribute('content', tag);
      document.head.appendChild(m);
    });
  } else if (ctx?.view && STATIC_VIEW_SEO[ctx.view]) {
    const info = STATIC_VIEW_SEO[ctx.view];
    title = `${info.title} | ${siteName}`;
    description = info.description;
    keywords = info.keywords;
    canonical = `${baseUrl}/?view=${encodeURIComponent(ctx.view)}`;
  } else if (ctx?.category && ctx.category !== 'Top Stories' && CATEGORY_SEO[ctx.category]) {
    const catSeo = CATEGORY_SEO[ctx.category];
    title = `${catSeo.title} | ${siteName}`;
    description = catSeo.description;
    keywords = `${ctx.category}, ${seo.metaKeywords}`;
    canonical = `${baseUrl}/?category=${encodeURIComponent(ctx.category)}`;
  }

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'keywords', keywords);
  upsertMeta('name', 'robots', robotsDirective);
  upsertMeta('name', 'googlebot-news', robotsDirective);
  if (seo.googleSiteVerification) {
    upsertMeta('name', 'google-site-verification', seo.googleSiteVerification.trim());
  }

  upsertMeta('property', 'og:type', article ? 'article' : 'website');
  upsertMeta('property', 'og:site_name', siteName);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonical);
  if (ogImage) {
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('property', 'og:image:type', 'image/jpeg');
    upsertMeta('property', 'og:image:width', '1200');
    upsertMeta('property', 'og:image:height', '675');
    upsertMeta('name', 'twitter:image', ogImage);
  }

  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  if (branding.twitterHandle) {
    upsertMeta('name', 'twitter:site', branding.twitterHandle);
  }
  upsertCanonical(canonical);

  // Update JSON-LD Structured Data (@graph)
  const scriptEl = document.getElementById('klorix-jsonld');
  if (!scriptEl) return;

  const orgNode = {
    '@type': 'NewsMediaOrganization',
    '@id': `${baseUrl}/#organization`,
    name: siteName,
    url: baseUrl,
    logo: {
      '@type': 'ImageObject',
      url: resolveAbsoluteUrl(baseUrl, branding.logoDataUrl) || `${baseUrl}/favicon.svg`,
    },
    parentOrganization: {
      '@type': 'Organization',
      name: agencyName,
    },
    publishingPrinciples: `${baseUrl}/?view=editorial`,
    correctionsPolicy: `${baseUrl}/?view=corrections`,
    ethicsPolicy: `${baseUrl}/?view=editorial`,
    diversityPolicy: `${baseUrl}/?view=editorial`,
    ownershipFundingInfo: `${baseUrl}/?view=masthead`,
    masthead: `${baseUrl}/?view=masthead`,
    knowsAbout: [
      'U.S. Economy & Personal Finance',
      'Federal Reserve & European Central Bank',
      'Technology, AI Governance & Cybersecurity',
      'Housing, Mortgages & Retirement Planning',
      'Healthcare, Science & Energy Policy',
      'Global Trade & Travel Regulations',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'editorial',
      email: branding.contactEmail || 'klorixtech@gmail.com',
      availableLanguage: ['English'],
    },
    areaServed: ['US', 'GB', 'CA', 'AU', 'DE', 'NL', 'CH', 'FR', 'EU'],
    description: seo.metaDescription,
    sameAs: [branding.youtubeChannelUrl].filter(Boolean),
  };

  if (article) {
    const wordCount = article.content.trim().split(/\s+/).filter(Boolean).length;
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        orgNode,
        {
          '@type': 'NewsArticle',
          headline: article.title.slice(0, 110),
          alternativeHeadline: article.seoTitle || article.title,
          description: description,
          image: [ogImage],
          datePublished: article.publishedAt,
          dateModified: article.updatedAt || article.publishedAt,
          inLanguage: 'en-US',
          isAccessibleForFree: true,
          wordCount,
          author: {
            '@type': 'Organization',
            name: article.author,
            url: `${baseUrl}/?view=masthead`,
          },
          publisher: { '@id': `${baseUrl}/#organization` },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonical,
          },
          articleSection: article.category,
          keywords,
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', '.article-dropcap'],
          },
          ...(article.sources && article.sources.length > 0
            ? { citation: article.sources.map((s) => s.url) }
            : {}),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: `${baseUrl}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: article.category,
              item: `${baseUrl}/?category=${encodeURIComponent(article.category)}`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: article.title,
              item: canonical,
            },
          ],
        },
      ],
    };
    scriptEl.textContent = JSON.stringify(schema);
    return;
  }

  if (ctx?.view === 'videos' && ctx.videos && ctx.videos.length > 0) {
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        orgNode,
        ...ctx.videos.slice(0, 6).map((v) => ({
          '@type': 'VideoObject',
          name: v.title,
          description: v.description,
          thumbnailUrl: `https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`,
          uploadDate: v.publishedAt,
          embedUrl: `https://www.youtube.com/embed/${v.youtubeId}`,
          publisher: { '@id': `${baseUrl}/#organization` },
        })),
      ],
    };
    scriptEl.textContent = JSON.stringify(schema);
    return;
  }

  const publishedFeed = (ctx?.articles || []).filter((a) => a.status === 'published');
  const itemListNodes =
    publishedFeed.length > 0 && (!ctx?.view || ctx.view === 'news')
      ? [
          {
            '@type': 'ItemList',
            name:
              ctx?.category && ctx.category !== 'Top Stories'
                ? `${siteName} — ${ctx.category}`
                : `${siteName} — Latest Reports`,
            itemListOrder: 'https://schema.org/ItemListOrderDescending',
            numberOfItems: Math.min(25, publishedFeed.length),
            itemListElement: publishedFeed.slice(0, 25).map((a, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              url: `${baseUrl}/?article=${encodeURIComponent(a.slug)}`,
              name: a.title,
            })),
          },
        ]
      : [];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      orgNode,
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: siteName,
        inLanguage: 'en-US',
        publisher: { '@id': `${baseUrl}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${baseUrl}/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      ...itemListNodes,
    ],
  };
  scriptEl.textContent = JSON.stringify(schema);
}

export function generateSitemapXml(seo: SeoSettings, articles: Article[]): string {
  const baseUrl = (seo.canonicalBaseUrl || 'https://klorix-blog.vercel.app').replace(/\/$/, '');
  const now = new Date().toISOString().split('T')[0];

  const staticUrls = [
    { path: '/', freq: 'hourly', priority: '1.0' },
    { path: '/?category=U.S.+News', freq: 'daily', priority: '0.9' },
    { path: '/?category=World', freq: 'daily', priority: '0.9' },
    { path: '/?category=Business', freq: 'daily', priority: '0.9' },
    { path: '/?category=Tech+%26+AI', freq: 'daily', priority: '0.9' },
    { path: '/?category=Politics', freq: 'daily', priority: '0.8' },
    { path: '/?category=Science', freq: 'daily', priority: '0.8' },
    { path: '/?category=Health', freq: 'daily', priority: '0.8' },
    { path: '/?category=Entertainment', freq: 'daily', priority: '0.8' },
    { path: '/?view=videos', freq: 'daily', priority: '0.8' },
    { path: '/?view=about', freq: 'monthly', priority: '0.7' },
    { path: '/?view=masthead', freq: 'monthly', priority: '0.7' },
    { path: '/?view=editorial', freq: 'monthly', priority: '0.7' },
    { path: '/?view=corrections', freq: 'weekly', priority: '0.6' },
    { path: '/?view=contact', freq: 'monthly', priority: '0.6' },
    { path: '/?view=privacy', freq: 'monthly', priority: '0.5' },
    { path: '/?view=terms', freq: 'monthly', priority: '0.5' },
    { path: '/?view=cookies', freq: 'monthly', priority: '0.5' },
  ];

  const urlEntries = [
    ...staticUrls.map(
      (entry) => `  <url>
    <loc>${escapeXml(baseUrl + entry.path)}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${entry.freq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    ),
    ...articles
      .filter((a) => a.status === 'published')
      .map((a) => {
        const imgUrl = resolveAbsoluteUrl(baseUrl, a.coverImage);
        const imageTag = imgUrl
          ? `\n    <image:image>
      <image:loc>${escapeXml(imgUrl)}</image:loc>
      <image:title>${escapeXml(a.title)}</image:title>
    </image:image>`
          : '';
        return `  <url>
    <loc>${escapeXml(`${baseUrl}/?article=${encodeURIComponent(a.slug)}`)}</loc>
    <lastmod>${(a.updatedAt || a.publishedAt).split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>${imageTag}
  </url>`;
      }),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlEntries.join('\n')}
</urlset>`;
}

export function generateNewsSitemapXml(
  seo: SeoSettings,
  branding: SiteBranding,
  articles: Article[]
): string {
  const baseUrl = (seo.canonicalBaseUrl || 'https://klorix-blog.vercel.app').replace(/\/$/, '');
  const siteName = branding.siteName || 'Klorix Blog';

  const recentArticles = [...articles]
    .filter((a) => a.status === 'published')
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 50);

  const entries = recentArticles.map(
    (a) => `  <url>
    <loc>${escapeXml(`${baseUrl}/?article=${encodeURIComponent(a.slug)}`)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(siteName)}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${new Date(a.publishedAt).toISOString()}</news:publication_date>
      <news:title>${escapeXml(a.title)}</news:title>
    </news:news>
  </url>`
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${entries.join('\n')}
</urlset>`;
}

export function generateRssXml(
  seo: SeoSettings,
  branding: SiteBranding,
  articles: Article[]
): string {
  const baseUrl = (seo.canonicalBaseUrl || 'https://klorix-blog.vercel.app').replace(/\/$/, '');
  const published = [...articles]
    .filter((a) => a.status === 'published')
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 40);

  const items = published.map((a) => {
    const link = `${baseUrl}/?article=${encodeURIComponent(a.slug)}`;
    const imgUrl = resolveAbsoluteUrl(baseUrl, a.coverImage);
    const mediaTag = imgUrl
      ? `\n      <media:content url="${escapeXml(imgUrl)}" medium="image" width="1200" height="675"/>`
      : '';
    return `    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>
      <category>${escapeXml(a.category)}</category>
      <description>${escapeXml(a.excerpt)}</description>${mediaTag}
    </item>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(branding.siteName || 'Klorix Blog')} — U.S., Europe &amp; Global News</title>
    <link>${escapeXml(`${baseUrl}/`)}</link>
    <description>${escapeXml(seo.metaDescription)}</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(`${baseUrl}/rss.xml`)}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
  </channel>
</rss>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = url.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host.endsWith('youtube.com')) {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => ['embed', 'shorts', 'live'].includes(p));
      if (embedIdx !== -1 && parts[embedIdx + 1]) {
        const id = parts[embedIdx + 1];
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function isSafeMediaUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('/') ||
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)
  );
}
