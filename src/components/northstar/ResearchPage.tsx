import type { ReactNode } from 'react';
import CleanLayout from '@/components/CleanLayout';
import SEO from '@/components/SEO';
import ResearchMenu from '@/components/northstar/ResearchMenu';
import SignalField from '@/components/northstar/SignalField';
import type { FieldShape } from '@/components/northstar/fieldShapes';
import Words from '@/components/northstar/Words';
import { useBlackPage } from '@/hooks/useBlackPage';
import { useReveal } from '@/hooks/useReveal';
import '@/assets/fonts/north-star/archivo.css';
import '@/pages/north-star.css';
import '@/pages/northstar/research.css';

const SITE = 'https://localhousellm.com';

interface ResearchPageProps {
  /** The page's address, used for the canonical link and breadcrumbs. */
  path: string;
  /** Browser-tab title, without the site name. */
  title: string;
  description: string;
  heading: string;
  intro?: ReactNode;
  /** Buttons under the introduction. */
  actions?: ReactNode;
  /** The North Star light, in a shape of this page's own. Left out on forms, where it would distract. */
  field?: FieldShape;
  /** Breadcrumb name, when the heading is a sentence. */
  crumb: string;
  /** A page between North Star and this one. */
  parent?: { name: string; path: string };
  children: ReactNode;
}

/** Shared frame of every North Star page below /north-star: menu, headline, search details. */
const ResearchPage = ({ path, title, description, heading, intro, actions, field, crumb, parent, children }: ResearchPageProps) => {
  const animated = useReveal('.nr');
  useBlackPage();

  const trail = [{ name: 'Home', path: '/' }, { name: 'North Star', path: '/north-star' }, ...(parent ? [parent] : []), { name: crumb, path }];

  return (
    <CleanLayout className={animated ? 'ns nr ns-anim' : 'ns nr'}>
      <SEO
        title={`${title} | LocalHouseLLM`}
        description={description}
        canonical={`${SITE}${path}`}
        ogImage={`${SITE}/og/north-star.png`}
        ogImageAlt="The North Star Project: extract every bit of intelligence we can possibly get"
        ogImageWidth={1200}
        ogImageHeight={630}
        schema={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${SITE}${path}#page`,
              url: `${SITE}${path}`,
              name: title,
              description,
              about: { '@id': `${SITE}/north-star#project` },
              publisher: { '@id': `${SITE}/#organization` },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: trail.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${SITE}${c.path}` })),
            },
          ],
        }}
      />

      <header className="nr-hero">
        {field && <SignalField className="nr-hero__field" shape={field} />}
        <ResearchMenu />
        <div className="ns-shell nr-hero__inner">
          <h1>
            <Words>{heading}</Words>
          </h1>
          {intro && <p className="nr-hero__intro">{intro}</p>}
          {actions && <div className="ns-actions">{actions}</div>}
        </div>
      </header>

      {children}
    </CleanLayout>
  );
};

export default ResearchPage;
