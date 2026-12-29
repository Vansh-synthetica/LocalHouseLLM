import { archive } from '@/data/archive';
import { paperText } from '@/data/papers';
import { opportunities, opportunityPath } from '@/data/northStarResearch';
import { releaseProducts } from '@/data/releases';

/**
 * Every public, indexable URL on the site. This one list drives the build-time
 * prerender (static HTML per page), sitemap.xml and the Netlify rewrite rules,
 * so a page cannot be in the sitemap without also being served as real HTML.
 */
export interface SiteRoute {
  path: string;
  /** Source files whose last git commit date becomes the sitemap <lastmod>. */
  sources: string[];
  /** Used when git history is unavailable (e.g. a shallow clone). */
  fallbackLastmod: string;
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority: number;
}

export const SITE_URL = 'https://localhousellm.com';

const page = (
  path: string,
  source: string,
  fallbackLastmod: string,
  changefreq: SiteRoute['changefreq'],
  priority: number,
): SiteRoute => ({ path, sources: [source], fallbackLastmod, changefreq, priority });

const withReleases = (route: SiteRoute, data = 'src/data/releases-summary.json'): SiteRoute => ({
  ...route,
  sources: [...route.sources, data],
});

const withResearch = (route: SiteRoute): SiteRoute => ({ ...route, sources: [...route.sources, 'src/data/northStarResearch.ts'] });

export const siteRoutes: SiteRoute[] = [
  // These pages change whenever a release lands, so the synced release data is a source too.
  withReleases(page('/', 'src/pages/Index.tsx', '2026-10-14', 'weekly', 1.0)),
  withReleases(page('/anvira', 'src/pages/Anvira.tsx', '2026-10-14', 'weekly', 0.95)),
  withReleases(page('/anvira-notes', 'src/pages/AnviraNotes.tsx', '2026-10-14', 'weekly', 0.95)),
  withReleases(page('/anvira-notes/mobile', 'src/pages/AnviraNotesMobile.tsx', '2026-12-10', 'weekly', 0.9)),
  withReleases(page('/releases', 'src/pages/Releases.tsx', '2026-10-14', 'daily', 0.85), 'src/data/releases.json'),
  ...releaseProducts.map((p) =>
    withReleases(
      page(`/releases/${p.id}`, 'src/pages/Releases.tsx', p.releases[0]?.date.slice(0, 10) ?? '2026-10-14', 'weekly', 0.75),
      'src/data/releases.json',
    ),
  ),
  page('/stack', 'src/pages/Stack.tsx', '2026-09-22', 'weekly', 0.9),
  {
    ...page('/north-star', 'src/pages/NorthStar.tsx', '2026-12-28', 'weekly', 0.9),
    // posting an update or changing a stage counts as a page change too
    sources: ['src/pages/NorthStar.tsx', 'src/data/northStar.ts'],
  },
  // North Star research pages; publishing an opportunity or project updates the pages that list it
  withResearch(page('/north-star/opportunities', 'src/pages/northstar/Opportunities.tsx', '2026-12-29', 'weekly', 0.85)),
  ...opportunities.map((o) =>
    withResearch(page(opportunityPath(o), 'src/pages/northstar/Opportunity.tsx', o.updated, 'weekly', 0.85)),
  ),
  withResearch(page('/north-star/projects', 'src/pages/northstar/Projects.tsx', '2026-12-29', 'weekly', 0.8)),
  withResearch(page('/north-star/contribute', 'src/pages/northstar/Contribute.tsx', '2026-12-29', 'monthly', 0.8)),
  withResearch(page('/north-star/partners', 'src/pages/northstar/Partners.tsx', '2026-12-29', 'monthly', 0.7)),
  page('/north-star/integrity', 'src/pages/northstar/Integrity.tsx', '2026-12-29', 'monthly', 0.7),
  page('/north-star/apply', 'src/pages/northstar/Apply.tsx', '2026-12-29', 'monthly', 0.7),
  page('/north-star/submit', 'src/pages/northstar/Submit.tsx', '2026-12-29', 'monthly', 0.6),
  page('/docs', 'src/pages/Docs.tsx', '2026-09-12', 'monthly', 0.8),
  page('/about', 'src/pages/About.tsx', '2026-09-22', 'monthly', 0.8),
  page('/brand', 'src/pages/Brand.tsx', '2026-12-29', 'monthly', 0.7),
  page('/faq', 'src/pages/Faq.tsx', '2026-09-12', 'monthly', 0.7),
  page('/archive', 'src/pages/Archive.tsx', '2026-09-12', 'weekly', 0.85),
  ...archive.map((e) => ({
    path: `/archive/${e.slug}`,
    sources: ['src/data/archive.ts', ...(paperText[e.slug] ? [`src/data/papers/${e.slug}.json`] : [])],
    fallbackLastmod: e.date,
    changefreq: 'yearly' as const,
    priority: 0.7,
  })),
];

/** Paths that only work in the browser (auth + signed-in app). Served from a noindex shell. */
export const appOnlyPaths = [
  // Anvira account pages (sign in, sign up, profile, password reset): noindex.
  '/account/*',
  // License-status lookup tool; intentionally noindex.
  '/orcha/license',
];

/** Old URLs, now permanent (301) server-side redirects instead of client-side ones. */
export const legacyRedirects: [from: string, to: string][] = [
  ['/mission', '/about#mission'],
  ['/vision', '/about'],
  ['/logo', '/brand'],
  ['/press', '/brand'],
  ['/contact', '/about#contact'],
  ['/work-with-us', '/about'],
  ['/stack/aicl', '/stack#aicl'],
  ['/stack/orcha', '/stack#orcha'],
  ['/stack/memory', '/stack#memory'],
  ['/stack/safety', '/stack#safety'],
  ['/stack/tools', '/stack#tools'],
  ['/stack/modules', '/stack#modules'],
  ['/nomi', '/stack#memory'],
  ['/products', '/anvira'],
  // Early Anvira model pages that Google still knows.
  ['/anvira/h1', '/anvira'],
  ['/anvira/o1', '/anvira'],
  ['/anvira/o1e', '/anvira'],
  ['/mobile', '/anvira-notes/mobile'],
  ['/ios', '/anvira-notes/mobile'],
  ['/iphone', '/anvira-notes/mobile'],
  ['/ipad', '/anvira-notes/mobile'],
  ['/android', '/anvira-notes/mobile#android'],
  ['/frameworks', '/stack'],
  ['/start', '/docs'],
  ['/benchmarks', '/stack'],
  ['/use-cases', '/'],
  ['/use-cases/*', '/'],
  ['/release-logs', '/releases'],
  ['/changelog', '/releases'],
  ['/sitemap', '/'],
  ['/opensource', '/archive'],
  ['/research', '/archive'],
  ['/research-papers', '/archive'],
  ['/northstar', '/north-star'],
  // The old website sign-in (its Supabase project no longer exists) → Anvira accounts.
  ['/login', '/account/signin'],
  ['/register', '/account/signup'],
  ['/signup', '/account/signup'],
  ['/forgot-password', '/account/signin'],
  ['/reset-password', '/account/signin'],
  ['/verify-email', '/account/signin'],
  ['/dashboard', '/account/profile'],
  ['/dashboard/*', '/account/profile'],
  ['/account', '/account/profile'],
];
