import { Article, SeoSettings, SiteBranding } from '../types/blog';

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

export function applySeoMetadata(
  seo: SeoSettings,
  branding: SiteBranding,
  article?: Article | null
) {
  if (typeof document === 'undefined') return;

  const baseUrl = (seo.canonicalBaseUrl || window.location.origin).replace(/\/$/, '');
  const title = article
    ? `${article.seoTitle || article.title} | ${branding.siteName}`
    : seo.metaTitle;
  const description = article
    ? article.seoDescription || article.excerpt
    : seo.metaDescription;
  const keywords = article ? article.seoKeywords || article.tags.join(', ') : seo.metaKeywords;
  const canonical = article ? `${baseUrl}/?article=${encodeURIComponent(article.slug)}` : `${baseUrl}/`;
  const ogImage = article?.coverImage || seo.ogImageUrl;

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'keywords', keywords);
  upsertMeta(
    'name',
    'robots',
    seo.robotsIndex ? 'index, follow, max-image-preview:large' : 'noindex, nofollow'
  );
  if (seo.googleSiteVerification) {
    upsertMeta('name', 'google-site-verification', seo.googleSiteVerification.trim());
  }

  upsertMeta('property', 'og:type', article ? 'article' : 'website');
  upsertMeta('property', 'og:site_name', branding.siteName);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonical);
  if (ogImage && /^https?:\/\//i.test(ogImage)) {
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('name', 'twitter:image', ogImage);
  }

  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertCanonical(canonical);

  // Update JSON-LD Structured Data
  const scriptEl = document.getElementById('klorix-jsonld');
  if (scriptEl) {
    const schema = article
      ? {
          '@context': 'https://schema.org',
          '@type': 'NewsArticle',
          headline: article.title,
          description: article.excerpt,
          datePublished: article.publishedAt,
          dateModified: article.updatedAt || article.publishedAt,
          author: {
            '@type': 'Organization',
            name: article.author,
          },
          publisher: {
            '@type': 'NewsMediaOrganization',
            name: branding.siteName,
            parentOrganization: {
              '@type': 'Organization',
              name: branding.agencyName || 'Klorix Tech',
            },
            ...(branding.logoDataUrl && /^https?:\/\//i.test(branding.logoDataUrl)
              ? { logo: { '@type': 'ImageObject', url: branding.logoDataUrl } }
              : {}),
          },
          mainEntityOfPage: canonical,
          articleSection: article.category,
          keywords: keywords,
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'NewsMediaOrganization',
          name: branding.siteName,
          url: baseUrl,
          parentOrganization: {
            '@type': 'Organization',
            name: branding.agencyName || 'Klorix Tech',
          },
          areaServed: ['US', 'GB', 'CA', 'AU', 'DE', 'NL', 'CH', 'FR', 'EU'],
          description: seo.metaDescription,
          sameAs: [branding.youtubeChannelUrl].filter(Boolean),
        };
    scriptEl.textContent = JSON.stringify(schema);
  }
}

export function generateSitemapXml(seo: SeoSettings, articles: Article[]): string {
  const baseUrl = (seo.canonicalBaseUrl || 'https://klorix-blog.vercel.app').replace(/\/$/, '');
  const now = new Date().toISOString().split('T')[0];

  const staticUrls = [
    '/',
    '/?category=U.S.+News',
    '/?category=World',
    '/?category=Business',
    '/?category=Tech+%26+AI',
    '/?category=Politics',
    '/?category=Science',
    '/?category=Health',
    '/?category=Entertainment',
    '/?view=videos',
    '/?view=about',
    '/?view=editorial',
    '/?view=contact',
    '/?view=privacy',
    '/?view=terms',
    '/?view=cookies',
  ];

  const urlEntries = [
    ...staticUrls.map(
      (loc) => `  <url>
    <loc>${escapeXml(baseUrl + loc)}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${loc === '/' ? 'hourly' : 'daily'}</changefreq>
    <priority>${loc === '/' ? '1.0' : '0.8'}</priority>
  </url>`
    ),
    ...articles
      .filter((a) => a.status === 'published')
      .map(
        (a) => `  <url>
    <loc>${escapeXml(`${baseUrl}/?article=${encodeURIComponent(a.slug)}`)}</loc>
    <lastmod>${(a.updatedAt || a.publishedAt).split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`
      ),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries.join('\n')}
</urlset>`;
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
