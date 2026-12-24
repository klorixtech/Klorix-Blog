import {
  AdSettings,
  Article,
  AutomationSettings,
  SeoSettings,
  SiteBranding,
  VideoBriefing,
} from '../types/blog';

export const DEFAULT_BRANDING: SiteBranding = {
  siteName: 'Klorix Blog',
  agencyName: 'Klorix Tech',
  tagline: 'U.S., Europe & Global News, Markets & Video Briefings',
  logoDataUrl: '',
  accentColor: '#0F2942',
  twitterHandle: '@klorixblog',
  youtubeChannelUrl: 'https://www.youtube.com',
  contactEmail: 'klorixtech@gmail.com',
  footerCopyright: '© 2026 Klorix Blog · A publication of Klorix Tech.',
};

export const DEFAULT_SEO: SeoSettings = {
  metaTitle: 'Klorix Blog — U.S., Europe & Global News, Markets & AI',
  metaDescription:
    'Klorix Blog, by Klorix Tech, delivers independent U.S., UK, and European breaking news, markets, technology, AI, policy analysis, and daily video briefings.',
  metaKeywords:
    'US news, Europe news, UK news, Wall Street, global markets, tech and AI, business, Washington politics, finance, science, Klorix Blog, Klorix Tech',
  canonicalBaseUrl: 'https://klorix-blog.vercel.app',
  googleSiteVerification: '',
  ogImageUrl: '',
  robotsIndex: true,
};

export const DEFAULT_ADS: AdSettings = {
  adsEnabled: true,
  network: 'adsterra',
  adsensePublisherId: '',
  headerSlotId: '',
  inArticleSlotId: '',
  sidebarSlotId: '',
  footerSlotId: '',
  adsterraDirectLink: '',
  adsterraHeaderBannerUrl: '',
  adsterraInArticleBannerUrl: '',
  adsterraSidebarBannerUrl: '',
  adsterraFooterBannerUrl: '',
};

export const DEFAULT_AUTOMATION: AutomationSettings = {
  autoPostEnabled: false,
  intervalMinutes: 60,
  defaultCategory: 'World',
  defaultTone: 'In-Depth Analysis',
  topicQueue: [
    'U.S. semiconductor supply chain milestones and Arizona fab output',
    'Global central bank interest rate outlook heading into 2027',
    'Commercial fusion energy pilots gaining traction in the Midwest',
  ],
};

// Initial editorial stories using our generated local photojournalism assets
export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'art-us-economy-2027',
    title: 'U.S. Markets Brace for a Pivotal Rate Cycle as Global Capital Shifts Toward American Assets',
    slug: 'us-markets-pivotal-rate-cycle-global-capital',
    excerpt:
      'Institutional investors in New York, London, and Tokyo are rebalancing portfolios toward U.S. Treasury debt and domestic industrial equities ahead of key Federal Reserve guidance.',
    content: `Institutional portfolio managers across Wall Street and major European financial centers are repositioning aggressively as the United States enters a critical stretch for monetary policy, wage growth, and cross-border capital inflows.

Treasury yields steadied during late afternoon trading in New York after manufacturing orders across the Midwest beat consensus estimates. Strategists note that steady consumer demand continues to differentiate the U.S. economy from slower-growing peers in Europe and East Asia, drawing sustained foreign allocations into dollar-denominated bonds and infrastructure funds.

## What Is Driving the Reallocation

Behind the shift sits a structural realignment in corporate capital expenditure. American industrial firms have committed tens of billions of dollars toward domestic grid upgrades, automated logistics corridors, and regional semiconductor manufacturing facilities. Analysts say that multi-year spending wave is buffering hiring even as borrowing costs remain higher than the pre-pandemic decade.

At the same time, housing affordability remains a central policy debate in Washington and state capitals. Economists caution that mortgage rates hovering above historic lows continue to slow first-time buyer mobility, widening the divide between existing homeowners and younger renters entering metropolitan job markets.

## Global Ripple Effects

Central bankers in Frankfurt, London, and Tokyo are watching Federal Reserve commentary closely. A resilient U.S. dollar lowers import prices for American households while raising external financing pressures for emerging economies carrying dollar-denominated debt.

Over the next quarter, market participants expect earnings clarity from major retail, energy, and cloud infrastructure leaders to determine whether the broader rally broadens beyond large-cap technology into small- and mid-cap American businesses.`,
    pullQuote:
      'Sustained domestic capital expenditure is giving the U.S. economy an unusual cushion heading into the next monetary cycle.',
    category: 'Business',
    author: 'Klorix Markets Desk',
    readTime: '5 min read',
    coverImage: '/src/assets/images/hero_us_economy_1798134244201.jpg',
    coverCaption: 'Lower Manhattan and the Financial District at dusk in New York City.',
    tags: ['U.S. Economy', 'Wall Street', 'Federal Reserve', 'Global Markets'],
    status: 'published',
    isFeatured: true,
    isBreaking: true,
    seoTitle: 'U.S. Markets Brace for Pivotal Rate Cycle | Klorix Blog',
    seoDescription:
      'Institutional investors are rebalancing toward U.S. equities and Treasuries as American industrial spending reshapes global capital flows.',
    seoKeywords: 'US markets, Wall Street, Federal Reserve, Treasury yields, global economy',
    views: 4280,
    publishedAt: '2026-12-24T13:15:00.000Z',
    sources: [
      { url: 'https://www.federalreserve.gov', title: 'Federal Reserve Board' },
      { url: 'https://www.bea.gov', title: 'U.S. Bureau of Economic Analysis' },
    ],
  },
  {
    id: 'art-ai-datacenter-power',
    title: 'Inside America’s Next-Generation Data Centers Racing to Match Rising Cloud Power Demand',
    slug: 'america-next-gen-data-centers-power-demand',
    excerpt:
      'From Northern Virginia to Texas and Ohio, hyperscale operators are redesigning cooling architecture and signing direct clean-energy contracts to keep AI clusters online.',
    content: `Across Virginia, Texas, and central Ohio, a quiet architectural transformation is redefining the physical backbone of the American internet. New hyperscale data centers built to train and serve modern artificial intelligence models require markedly higher rack density, liquid cooling loops, and dedicated substation capacity than facilities completed only five years ago.

Utilities serving the fastest-growing corridors report unprecedented interconnection requests. Regional grid operators are responding with multi-year transmission expansions, pairing fast-deploy battery storage with nuclear and solar supply agreements designed to guarantee uninterrupted baseload power without driving up residential utility bills.

## Engineering for Efficiency

Facility engineers have pivoted away from legacy air-cooled hallways toward closed-loop direct-to-chip liquid cooling. The shift allows operators to recycle heat, cut water evaporation losses, and pack significantly more compute capacity inside a smaller land footprint.

Local municipalities are simultaneously drafting updated zoning standards covering acoustic buffers, backup generator emissions, and transparent power-usage reporting. Industry observers say communities that negotiate clear infrastructure agreements upfront are seeing the fastest permitting timelines and long-term property tax revenue.`,
    pullQuote:
      'Energy transmission and thermal engineering have become the defining bottlenecks of the next computing era.',
    category: 'Tech & AI',
    author: 'Klorix Technology Desk',
    readTime: '4 min read',
    coverImage: '/src/assets/images/news_ai_data_center_1798134240682.jpg',
    coverCaption: 'Inside a high-density American cloud computing corridor engineered for thermal efficiency.',
    tags: ['Technology', 'AI Infrastructure', 'Energy Grid', 'Cloud Computing'],
    status: 'published',
    isFeatured: false,
    isBreaking: false,
    seoTitle: 'Inside America’s Next-Gen AI Data Centers | Klorix Blog',
    seoDescription:
      'How hyperscale operators in Virginia, Texas, and Ohio are tackling power demand with liquid cooling and direct clean-energy contracts.',
    seoKeywords: 'AI data centers, US power grid, cloud computing, tech news',
    views: 3150,
    publishedAt: '2026-12-24T11:30:00.000Z',
  },
  {
    id: 'art-capitol-bipartisan-bill',
    title: 'Washington Advances New Trade & Infrastructure Framework Focused on Allied Supply Chains',
    slug: 'washington-advances-trade-infrastructure-framework',
    excerpt:
      'Lawmakers on Capitol Hill outlined fresh incentives aimed at strengthening maritime ports, customs modernization, and bilateral resilience across the Atlantic and Pacific.',
    content: `Leaders on Capitol Hill unveiled a revised legislative framework this week targeting American port capacity, digital customs clearing, and expanded trade coordination with Indo-Pacific and European partners.

Supporters emphasize that reducing single-source bottlenecks for critical minerals, medical supplies, and industrial electronics remains one of the few policy areas drawing sustained bipartisan attention. Under the draft proposal, federal matching grants would prioritize rail-to-port intermodal upgrades along both coasts and the Gulf of Mexico.

## Balancing Domestic Industry and Trade

Business chambers welcomed the customs automation provisions, noting that predictable clearance windows lower warehousing overhead for mid-sized U.S. exporters. Meanwhile, regional labor advocates pressed for stronger domestic workforce training benchmarks tied directly to grant disbursements.

Committee hearings are scheduled to resume early next month, setting up an active policy calendar ahead of the spring appropriation cycle.`,
    pullQuote:
      'Modernizing intermodal rail and port corridors remains a rare point of bipartisan urgency in Washington.',
    category: 'Politics',
    author: 'Klorix Washington Bureau',
    readTime: '4 min read',
    coverImage: '/src/assets/images/news_capitol_diplomacy_1798134241853.jpg',
    coverCaption: 'The United States Capitol in Washington, D.C. at sunrise.',
    tags: ['Washington', 'U.S. Policy', 'Trade', 'Infrastructure'],
    status: 'published',
    isFeatured: false,
    isBreaking: false,
    seoTitle: 'Washington Advances Trade & Infrastructure Framework',
    seoDescription:
      'Capitol Hill lawmakers outline new port modernization grants and allied supply-chain trade incentives.',
    seoKeywords: 'US politics, Washington DC, trade policy, infrastructure bill',
    views: 2640,
    publishedAt: '2026-12-24T09:45:00.000Z',
  },
  {
    id: 'art-global-shipping-routes',
    title: 'Global Freight Corridors Adapt as Automated Terminals Trim Container Dwell Times',
    slug: 'global-freight-corridors-automated-terminals',
    excerpt:
      'Major maritime hubs from Rotterdam to Long Beach are reporting faster vessel turnarounds after deploying predictive berth scheduling and electric gantry cranes.',
    content: `International shipping lines are closing out the year with tighter schedule reliability after rolling out digital berth coordination across major hubs in North America, Europe, and Southeast Asia.

Cargo operators say sharing real-time vessel arrival and customs clearance telemetry between ships, port authorities, and inland trucking fleets has noticeably reduced congestion outside anchorages. At West Coast and Gulf terminals, newly commissioned electric cranes have lowered idling emissions while accelerating container discharge speeds.

## Preparing for Seasonal Demand

Retail importers heading into the new year report more predictable transit windows than during recent volatility cycles, allowing them to operate leaner regional inventory buffers and limit unexpected surcharge swings.`,
    pullQuote:
      'Predictive scheduling across ships, rail yards, and customs agencies is quietly resetting global freight reliability.',
    category: 'World',
    author: 'Klorix Global Desk',
    readTime: '3 min read',
    coverImage: '/src/assets/images/news_global_shipping_1798134243364.jpg',
    coverCaption: 'Automated gantry cranes servicing container vessels at dawn.',
    tags: ['World News', 'Supply Chain', 'Shipping', 'Trade'],
    status: 'published',
    isFeatured: false,
    isBreaking: false,
    seoTitle: 'Global Freight Corridors Trim Container Dwell Times',
    seoDescription:
      'Major international ports deploy predictive scheduling and electric gantry cranes to improve global shipping reliability.',
    seoKeywords: 'international news, global shipping, supply chain, freight',
    views: 1985,
    publishedAt: '2026-12-23T18:20:00.000Z',
  },
  {
    id: 'art-southwest-solar-storage',
    title: 'Western States Add Record Grid-Scale Battery Capacity Alongside Desert Solar Arrays',
    slug: 'western-states-record-grid-battery-capacity',
    excerpt:
      'Utility engineers across California, Nevada, and Arizona are pairing photovoltaic fields with multi-hour storage banks to stabilize peak evening electricity demand.',
    content: `Across the American Southwest, utility-scale solar developers are pairing nearly every new generation project with co-located battery storage banks capable of dispatching clean electricity well after sunset.

Grid operators credit the storage buildout with absorbing midday solar surplus and sharply trimming peak evening reliance on older peaker turbines during extreme summer heat waves. Regulators in neighboring states are now studying streamlined siting rules to replicate the model along interstate transmission corridors.`,
    pullQuote:
      'Co-located storage is transforming intermittent desert sunshine into dependable evening grid capacity.',
    category: 'U.S. News',
    author: 'Klorix National Desk',
    readTime: '4 min read',
    coverImage: '/src/assets/images/news_clean_energy_1798134242198.jpg',
    coverCaption: 'Utility-scale solar array and ridge wind turbines in the American Southwest.',
    tags: ['U.S. News', 'Clean Energy', 'California', 'Infrastructure'],
    status: 'published',
    isFeatured: false,
    isBreaking: false,
    seoTitle: 'Western States Add Record Grid Battery Capacity',
    seoDescription:
      'California, Nevada, and Arizona expand grid-scale battery storage paired with solar arrays to meet evening demand.',
    seoKeywords: 'US energy news, solar power, grid batteries, California',
    views: 1740,
    publishedAt: '2026-12-23T14:10:00.000Z',
  },
  {
    id: 'art-biomedical-diagnostics',
    title: 'American Research Labs Accelerate Rapid Genomic Screening for Early Disease Detection',
    slug: 'american-labs-rapid-genomic-screening',
    excerpt:
      'Boston and San Francisco medical centers report significant turnaround reductions using automated lab workflows and lower-cost sequencing optics.',
    content: `Biomedical teams in Boston, Houston, and the San Francisco Bay Area are expanding pilot programs that integrate high-throughput genomic screening directly into routine hospital diagnostics.

Researchers note that shrinking reagent costs and automated sample preparation pipelines have brought turnaround times down from weeks to days. Clinicians say faster molecular profiles allow oncology and rare-disease specialists to tailor treatment protocols earlier, reducing trial-and-error prescribing and improving patient outcomes nationwide.`,
    pullQuote:
      'Faster, lower-cost sequencing is shifting precision medicine from boutique trials into everyday clinical practice.',
    category: 'Science',
    author: 'Klorix Science & Health Desk',
    readTime: '4 min read',
    coverImage: '/src/assets/images/news_science_lab_1798134242568.jpg',
    coverCaption: 'Researchers conducting genomic screening inside a modern U.S. biomedical lab.',
    tags: ['Science', 'Health', 'Biotech', 'Medical Research'],
    status: 'published',
    isFeatured: false,
    isBreaking: false,
    seoTitle: 'U.S. Labs Accelerate Rapid Genomic Screening | Klorix Blog',
    seoDescription:
      'Automated biomedical workflows are cutting genomic diagnostic turnaround times across leading American hospitals.',
    seoKeywords: 'science news, genomic screening, biotech, US health research',
    views: 1520,
    publishedAt: '2026-12-23T09:05:00.000Z',
  },
];

// Curated default YouTube briefings (user can add/replace with their own YouTube channel videos in Admin)
export const INITIAL_VIDEOS: VideoBriefing[] = [
  {
    id: 'vid-1',
    title: 'U.S. Markets & Federal Reserve Outlook: Key Signals for 2027',
    youtubeId: 'aqz-KE-bpKQ',
    description:
      'A concise visual briefing exploring Treasury yields, domestic industrial investment, and cross-border capital movement.',
    category: 'Business',
    duration: '10:34',
    channelName: 'Klorix Video Desk',
    publishedAt: '2026-12-24T10:00:00.000Z',
    views: 1840,
  },
  {
    id: 'vid-2',
    title: 'Powering the Next Generation of U.S. Cloud & AI Infrastructure',
    youtubeId: 'LXb3EKWsInQ',
    description:
      'Field report examining how hyperscale data centers and clean energy grids are scaling together across America.',
    category: 'Tech & AI',
    duration: '08:12',
    channelName: 'Klorix Video Desk',
    publishedAt: '2026-12-23T15:30:00.000Z',
    views: 1290,
  },
];
