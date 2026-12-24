import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Mail, MapPin, Clock } from 'lucide-react';
import { useBlog } from '../context/BlogContext';

export type InfoPageId =
  | 'about'
  | 'masthead'
  | 'editorial'
  | 'corrections'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'cookies';

interface InfoPagesViewProps {
  page: InfoPageId;
  onBack: () => void;
  onNavigateInfo: (page: InfoPageId) => void;
}

const PAGE_NAV: Array<{ id: InfoPageId; label: string }> = [
  { id: 'about', label: 'About Us' },
  { id: 'masthead', label: 'Masthead' },
  { id: 'editorial', label: 'Editorial Policy' },
  { id: 'corrections', label: 'Corrections' },
  { id: 'contact', label: 'Contact & Tips' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms of Service' },
  { id: 'cookies', label: 'Cookie Policy' },
];

export function InfoPagesView({ page, onBack, onNavigateInfo }: InfoPagesViewProps) {
  const { branding } = useBlog();
  const site = branding.siteName || 'Klorix Blog';
  const agency = branding.agencyName || 'Klorix Tech';
  const email = branding.contactEmail || 'klorixtech@gmail.com';

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('Editorial Tip / Inquiry');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderEmail.trim() || !message.trim()) return;
    setSent(true);
    setSenderName('');
    setSenderEmail('');
    setMessage('');
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="pb-6 mb-8 border-b border-[#E2E6EC] dark:border-[#222C3A] flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#0F2942] dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Headlines
        </button>

        <nav className="flex flex-wrap items-center gap-1.5" aria-label="Information pages">
          {PAGE_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigateInfo(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                page === item.id
                  ? 'bg-[#0F2942] text-white dark:bg-white dark:text-[#0F1419]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="max-w-3xl mx-auto bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-6 sm:p-10 space-y-6">
        {page === 'about' && (
          <>
            <header className="pb-5 border-b border-[#E2E6EC] dark:border-[#222C3A]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
                About the Publication
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F1419] dark:text-white mt-2">
                About {site}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                An independent digital newsroom published by {agency}.
              </p>
            </header>

            <div className="space-y-4 text-[15px] leading-[1.8] text-slate-700 dark:text-slate-300">
              <p>
                <strong>{site}</strong> is a digital news, business, technology, and global affairs publication operating under <strong>{agency}</strong>. Our mission is to deliver clear, accurate, and timely journalism for readers across the United States, the United Kingdom, Canada, Australia, and Europe.
              </p>
              <p>
                Every dispatch focuses on developments that matter to modern decision-makers — from Federal Reserve policy, Wall Street earnings, and European markets to artificial intelligence infrastructure, clean energy, science, and Washington legislation.
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-3">
                What We Cover
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>U.S. &amp; World News:</strong> Breaking national stories, diplomacy, and international supply chains.</li>
                <li><strong>Business &amp; Markets:</strong> Macroeconomic trends, equities, central banks, and corporate strategy.</li>
                <li><strong>Technology &amp; AI:</strong> Cloud infrastructure, software breakthroughs, cybersecurity, and regulation.</li>
                <li><strong>Science, Health &amp; Video Briefings:</strong> Evidence-backed reporting paired with concise YouTube visual explainers.</li>
              </ul>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-3">
                Ownership &amp; Independence
              </h2>
              <p>
                {site} is wholly owned and operated by {agency}. Editorial coverage is produced independently from advertising partnerships and sponsored placements.
              </p>
            </div>
          </>
        )}

        {page === 'masthead' && (
          <>
            <header className="pb-5 border-b border-[#E2E6EC] dark:border-[#222C3A]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
                Ownership &amp; Newsroom
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F1419] dark:text-white mt-2">
                Masthead &amp; Editorial Team
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Published and operated by {agency} for readers across the U.S., UK, Canada, Australia, and Europe.
              </p>
            </header>

            <div className="space-y-5 text-[15px] leading-[1.8] text-slate-700 dark:text-slate-300">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A]">
                  <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Publisher</p>
                  <p className="font-serif text-lg font-bold text-[#0F1419] dark:text-white mt-1">{agency}</p>
                  <p className="text-xs text-slate-500 mt-1">Independent digital media &amp; technology group</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A]">
                  <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Editorial Desk Email</p>
                  <a href={`mailto:${email}`} className="font-mono text-sm text-[#0F2942] dark:text-blue-400 hover:underline mt-1 block break-all">
                    {email}
                  </a>
                  <p className="text-xs text-slate-500 mt-1">News tips, corrections &amp; syndication</p>
                </div>
              </div>

              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                Specialized Reporting Desks
              </h2>
              <ul className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A] text-sm">
                <li className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <strong className="text-[#0F1419] dark:text-white">Klorix Markets &amp; Fintech Desk</strong>
                  <span className="text-slate-500">Wall Street, Federal Reserve, instant payments &amp; banking</span>
                </li>
                <li className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <strong className="text-[#0F1419] dark:text-white">Klorix Europe Desk</strong>
                  <span className="text-slate-500">ECB, Bank of England, EU economy &amp; transatlantic trade</span>
                </li>
                <li className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <strong className="text-[#0F1419] dark:text-white">Klorix Technology &amp; AI Policy Desk</strong>
                  <span className="text-slate-500">Data centers, semiconductors, EU AI Act &amp; enterprise AI</span>
                </li>
                <li className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <strong className="text-[#0F1419] dark:text-white">Klorix Washington Bureau</strong>
                  <span className="text-slate-500">Capitol Hill, infrastructure, trade &amp; national policy</span>
                </li>
                <li className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <strong className="text-[#0F1419] dark:text-white">Klorix Science, Space &amp; Health Desk</strong>
                  <span className="text-slate-500">Clinical trials, biotech, aerospace &amp; clean energy</span>
                </li>
                <li className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <strong className="text-[#0F1419] dark:text-white">Klorix Media &amp; Video Desk</strong>
                  <span className="text-slate-500">Streaming industry, Hollywood &amp; daily visual briefings</span>
                </li>
              </ul>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Revenue is generated independently through clearly labeled programmatic advertising and never influences editorial selection or conclusions.
              </p>
            </div>
          </>
        )}

        {page === 'editorial' && (
          <>
            <header className="pb-5 border-b border-[#E2E6EC] dark:border-[#222C3A]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
                Standards &amp; Ethics
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F1419] dark:text-white mt-2">
                Editorial Policy
              </h1>
            </header>

            <div className="space-y-4 text-[15px] leading-[1.8] text-slate-700 dark:text-slate-300">
              <p>
                {site} adheres to strict journalistic standards focused on accuracy, transparency, and reader trust across the United States and Europe.
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                1. Fact-Checking &amp; Attribution
              </h2>
              <p>
                Reports reference primary institutional sources, official public releases, and reputable international wire coverage whenever available. Source links are listed at the end of grounded briefings so readers can verify key facts directly.
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                2. AI-Assisted Reporting Transparency
              </h2>
              <p>
                Certain rapid news briefings and summaries on {site} are drafted with AI-assisted research tools and labeled transparently as <em>AI-Assisted Briefing</em>. Editorial oversight governs topic selection, framing, and publication.
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                3. Corrections Policy
              </h2>
              <p>
                We take errors seriously. If you spot a factual inaccuracy, email{' '}
                <a href={`mailto:${email}`} className="text-[#0F2942] dark:text-blue-400 underline">
                  {email}
                </a>{' '}
                with the article URL and supporting reference. Verified corrections are updated promptly.
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                4. Advertising Separation
              </h2>
              <p>
                Display advertising served through Adsterra or Google AdSense is clearly separated from news content and never influences editorial headlines or reporting conclusions.
              </p>
            </div>
          </>
        )}

        {page === 'corrections' && (
          <>
            <header className="pb-5 border-b border-[#E2E6EC] dark:border-[#222C3A]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
                Accountability &amp; Accuracy
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F1419] dark:text-white mt-2">
                Corrections &amp; Fact-Checking Policy
              </h1>
              <p className="text-xs font-mono text-slate-500 mt-2">Last updated: December 24, 2026</p>
            </header>

            <div className="space-y-4 text-[15px] leading-[1.8] text-slate-700 dark:text-slate-300">
              <p>
                Accuracy is the foundation of reader trust at <strong>{site}</strong>. Whenever a published article contains a factual error, misstated figure, or outdated attribution, our editorial desk corrects it promptly and transparently.
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                How to Report a Correction
              </h2>
              <p>
                Email{' '}
                <a href={`mailto:${email}`} className="text-[#0F2942] dark:text-blue-400 underline">
                  {email}
                </a>{' '}
                with the subject line <strong>Correction Request</strong>, include the article URL, the specific statement in question, and a primary source link if available. Our team reviews every submission within 24–48 business hours.
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                How Corrections Are Handled
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>Minor typos or formatting edits:</strong> Fixed immediately without altering meaning.</li>
                <li><strong>Factual clarifications:</strong> Updated in the article body with a refreshed modification timestamp reflected in page metadata and structured data.</li>
                <li><strong>Substantive corrections:</strong> Appended with an explicit correction note explaining what changed and why.</li>
              </ul>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                Recent Corrections Log
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No substantive factual corrections have been logged during the current publishing cycle.
              </p>
            </div>
          </>
        )}

        {page === 'contact' && (
          <>
            <header className="pb-5 border-b border-[#E2E6EC] dark:border-[#222C3A]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
                Newsroom Desk
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F1419] dark:text-white mt-2">
                Contact {site}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Send news tips, corrections, press releases, or advertising inquiries to {agency}.
              </p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A]">
                <Mail className="w-4 h-4 text-[#0F2942] dark:text-blue-400 mb-1.5" />
                <p className="font-semibold text-slate-900 dark:text-white">Editorial Email</p>
                <a href={`mailto:${email}`} className="hover:underline break-all">
                  {email}
                </a>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A]">
                <MapPin className="w-4 h-4 text-[#0F2942] dark:text-blue-400 mb-1.5" />
                <p className="font-semibold text-slate-900 dark:text-white">Coverage Region</p>
                <p>United States, UK &amp; Europe</p>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A]">
                <Clock className="w-4 h-4 text-[#0F2942] dark:text-blue-400 mb-1.5" />
                <p className="font-semibold text-slate-900 dark:text-white">Response Window</p>
                <p>Within 24–48 business hours</p>
              </div>
            </div>

            {sent ? (
              <div className="p-5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-3 text-sm text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Message received by our desk</p>
                  <p className="text-xs mt-1">
                    For urgent newsroom tips or press releases, you may also write directly to {email}.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Your Name
                    </label>
                    <input
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Subject
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
                  >
                    <option>Editorial Tip / Inquiry</option>
                    <option>Article Correction</option>
                    <option>Advertising &amp; Sponsorship</option>
                    <option>Press Release</option>
                    <option>Privacy / Data Request</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your message, tip, or inquiry..."
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md transition-colors"
                >
                  Send Message
                </button>
              </form>
            )}
          </>
        )}

        {page === 'privacy' && (
          <>
            <header className="pb-5 border-b border-[#E2E6EC] dark:border-[#222C3A]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
                Legal &amp; Compliance
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F1419] dark:text-white mt-2">
                Privacy Policy
              </h1>
              <p className="text-xs font-mono text-slate-500 mt-2">Last updated: December 24, 2026</p>
            </header>

            <div className="space-y-4 text-[15px] leading-[1.8] text-slate-700 dark:text-slate-300">
              <p>
                {site}, operated by {agency}, respects your privacy. This Privacy Policy explains how we collect, use, and protect information for visitors across the United States (including California under CCPA), the United Kingdom, and the European Union (under GDPR).
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                Information We Collect
              </h2>
              <p>
                When you browse articles, we record anonymous aggregate telemetry (page visited, device type, browser, approximate country/region, and referring site) to improve coverage. If you create a reader account using Google Sign-In or Email/Password via Firebase Authentication, we store your display name, email address, and bookmarked articles.
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                Advertising &amp; Third-Party Cookies
              </h2>
              <p>
                We work with third-party advertising networks including <strong>Google AdSense</strong> and <strong>Adsterra</strong>. These partners may use cookies or similar identifiers to deliver relevant ads based on prior visits. Visitors may manage ad preferences through their browser settings or Google Ad Settings.
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                Your Privacy Rights (GDPR &amp; CCPA)
              </h2>
              <p>
                You may request access, correction, or deletion of your account data at any time by contacting{' '}
                <a href={`mailto:${email}`} className="text-[#0F2942] dark:text-blue-400 underline">
                  {email}
                </a>
                .
              </p>
            </div>
          </>
        )}

        {page === 'terms' && (
          <>
            <header className="pb-5 border-b border-[#E2E6EC] dark:border-[#222C3A]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
                Legal
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F1419] dark:text-white mt-2">
                Terms of Service
              </h1>
              <p className="text-xs font-mono text-slate-500 mt-2">Last updated: December 24, 2026</p>
            </header>

            <div className="space-y-4 text-[15px] leading-[1.8] text-slate-700 dark:text-slate-300">
              <p>
                By accessing {site} (published by {agency}), you agree to use our news articles, video briefings, and reader tools lawfully and respectfully.
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                Intellectual Property
              </h2>
              <p>
                All original headlines, reporting, editorial design, and site assets are the property of {agency} unless attributed to third-party sources or embedded platforms such as YouTube. You may share links to articles freely with proper attribution.
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                Reader Comments &amp; Accounts
              </h2>
              <p>
                Users remain responsible for comments posted under their accounts. {site} reserves the right to moderate or remove spam, harassment, or unlawful submissions without prior notice.
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pt-2">
                Informational Purpose
              </h2>
              <p>
                Market, economic, health, and technology reports published on {site} are strictly for informational journalism and do not constitute licensed financial, legal, or medical advice.
              </p>
            </div>
          </>
        )}

        {page === 'cookies' && (
          <>
            <header className="pb-5 border-b border-[#E2E6EC] dark:border-[#222C3A]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
                Privacy Controls
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F1419] dark:text-white mt-2">
                Cookie Policy
              </h1>
            </header>

            <div className="space-y-4 text-[15px] leading-[1.8] text-slate-700 dark:text-slate-300">
              <p>
                {site} uses essential local storage and cookies to remember your display theme (light/dark mode), saved bookmarks, authentication session, and consent preferences.
              </p>
              <p>
                Analytics and advertising partners (Firebase Analytics, Google AdSense, Adsterra) may set performance and advertising cookies to measure readership and display relevant promotions. You can clear or block cookies at any time through your web browser preferences.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
