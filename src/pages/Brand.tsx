import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import SEO from '@/components/SEO';
import notesEditor from '@/assets/home/notes-editor.webp';
import notesStudy from '@/assets/home/notes-study.webp';
import anviraChanges from '@/assets/home/anvira-changes.webp';
import anviraHome from '@/assets/anvira/home-window.webp';
import './brand.css';

/**
 * Logos and pictures. Image search only collects pictures that a page shows as real <img> files,
 * and most of this site's artwork is drawn in code, so this page is where those files live.
 * It is meant for the press and for search engines, so only the About page and the sitemap lead here.
 * Files under /images are made by scripts/make-og-images.mjs. Never rename them: search engines
 * would treat a new address as a new picture.
 */
interface Picture {
  src: string;
  name: string;
  /** What the picture shows, for the alt text and image search. */
  alt: string;
  width: number;
  height: number;
  wide?: boolean;
}

interface Group {
  id: string;
  title: string;
  intro: React.ReactNode;
  pictures: Picture[];
}

const groups: Group[] = [
  {
    id: 'localhousellm',
    title: 'LocalHouseLLM logo',
    intro: (
      <>
        A small house built from squares, because our AI lives at home, on your own devices. Read more{' '}
        <Link to="/about">about LocalHouseLLM</Link>.
      </>
    ),
    pictures: [
      { src: '/images/localhousellm-logo.png', name: 'LocalHouseLLM logo', alt: 'LocalHouseLLM logo: a black house built from small squares on a cream background', width: 1200, height: 1200 },
      { src: '/images/localhousellm-logo-with-name.png', name: 'LocalHouseLLM logo with name', alt: 'LocalHouseLLM logo with its name: the square-built house beside the word \\ocalhousellm', width: 1600, height: 640 },
      { src: '/images/localhousellm-logo-with-name-white.png', name: 'LocalHouseLLM logo with name, white', alt: 'White LocalHouseLLM logo with its name on a black background', width: 1600, height: 640 },
    ],
  },
  {
    id: 'north-star',
    title: 'North Star Project logo',
    intro: (
      <>
        Four beams of light around an open middle. It belongs to <Link to="/north-star">The North Star Project</Link>, our
        long-term AI research.
      </>
    ),
    pictures: [
      { src: '/images/north-star-project-logo.png', name: 'North Star Project logo', alt: 'The North Star Project logo by LocalHouseLLM: four white beams of light forming a star on black', width: 1200, height: 1200 },
      { src: '/images/north-star-project-logo-with-name.png', name: 'North Star Project logo with name', alt: 'The North Star Project logo with its name, in white on black', width: 1600, height: 640 },
      { src: '/images/north-star-project.png', name: 'North Star Project artwork', alt: 'The North Star Project artwork by LocalHouseLLM: a beam of white, blue and orange light made of small squares on black', width: 3840, height: 2160, wide: true },
    ],
  },
  {
    id: 'anvira',
    title: 'Anvira',
    intro: (
      <>
        <Link to="/anvira">Anvira</Link> is our free AI agent for Windows. It runs on your own PC.
      </>
    ),
    pictures: [
      { src: '/images/anvira-logo.png', name: 'Anvira logo', alt: 'Anvira logo by LocalHouseLLM: blue squares climbing to a peak and down again', width: 1200, height: 1200 },
      { src: anviraHome, name: 'Anvira start screen', alt: 'Anvira by LocalHouseLLM on Windows: the start screen with one message box and a model picker', width: 1600, height: 878 },
      { src: anviraChanges, name: 'Anvira showing its changes', alt: 'Anvira by LocalHouseLLM after building a Snake game, listing each file it changed', width: 1400, height: 768 },
    ],
  },
  {
    id: 'anvira-notes',
    title: 'Anvira Notes',
    intro: (
      <>
        <Link to="/anvira-notes">Anvira Notes</Link> is our free notes and study app for Windows, iPhone, iPad and Android.
      </>
    ),
    pictures: [
      { src: '/images/anvira-notes-logo.webp', name: 'Anvira Notes logo', alt: 'Anvira Notes logo by LocalHouseLLM: a blue notebook drawn in small squares', width: 512, height: 512 },
      { src: notesEditor, name: 'Writing in Anvira Notes', alt: 'Anvira Notes by LocalHouseLLM on Windows, with a biology page about cell respiration open', width: 1400, height: 790 },
      { src: notesStudy, name: 'Studying in Anvira Notes', alt: 'The Study screen in Anvira Notes by LocalHouseLLM, with a lesson path, daily goal and streak', width: 1400, height: 790 },
    ],
  },
];

const SITE = 'https://localhousellm.com';
const organization = { '@id': `${SITE}/#organization` };

const schema = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'LocalHouseLLM logos and pictures',
  url: `${SITE}/brand`,
  description: 'The official logos and pictures of LocalHouseLLM, The North Star Project, Anvira and Anvira Notes.',
  isPartOf: { '@id': `${SITE}/#website` },
  about: organization,
  primaryImageOfPage: { '@type': 'ImageObject', contentUrl: `${SITE}/images/localhousellm-logo.png` },
  hasPart: groups.flatMap((g) =>
    g.pictures.map((p) => ({
      '@type': 'ImageObject',
      name: p.name,
      caption: p.alt,
      contentUrl: SITE + p.src,
      width: p.width,
      height: p.height,
      creator: organization,
      creditText: 'LocalHouseLLM',
      copyrightNotice: 'LocalHouseLLM',
    })),
  ),
};

const Brand = () => (
  <Layout>
    <SEO
      title="LocalHouseLLM Logo, North Star Logo & Pictures"
      description="The official LocalHouseLLM logo, The North Star Project logo, and pictures of Anvira and Anvira Notes. Open or download each one at full size."
      canonical="https://localhousellm.com/brand"
      ogImage="https://localhousellm.com/images/localhousellm-logo-with-name.png"
      ogImageAlt="LocalHouseLLM logo with its name"
      ogImageWidth={1600}
      ogImageHeight={640}
      schema={schema}
    />

    <header className="max-container brand-hero">
      <h1>Logos and pictures</h1>
      <p>
        For anyone writing about LocalHouseLLM: these are the official logos and pictures of everything we make. Please
        use them as they are.
      </p>
    </header>

    {groups.map((g, gi) => (
      <section key={g.id} id={g.id} className="max-container brand-group scroll-mt-20">
        <div className="brand-group__head">
          <h2>{g.title}</h2>
          <p>{g.intro}</p>
        </div>
        <ul>
          {g.pictures.map((p) => (
            <li key={p.src} className={p.wide ? 'brand-wide' : undefined} style={{ '--ratio': p.width / p.height } as React.CSSProperties}>
              <figure>
                <img src={p.src} alt={p.alt} width={p.width} height={p.height} loading={gi === 0 ? undefined : 'lazy'} />
                <figcaption>
                  <span>{p.name}</span>
                  <a href={p.src} download aria-label={`Download ${p.name}`}>
                    Download
                  </a>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </Layout>
);

export default Brand;
