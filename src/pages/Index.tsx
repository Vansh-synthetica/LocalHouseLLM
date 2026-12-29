import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

import CleanLayout from '@/components/CleanLayout';
import SEO from '@/components/SEO';
import { ScrollWords, StackFlow } from '@/components/home/HomeMotion';
import { DownloadButton } from '@/components/anvira/AvKit';
import NorthStarMark from '@/components/northstar/NorthStarMark';
import SignalField from '@/components/northstar/SignalField';
import { archive, getEntry } from '@/data/archive';
import { formatNorthStarDate, northStarStages, northStarUpdates } from '@/data/northStar';
import {
  type ProductId,
  formatReleaseDate,
  formatSize,
  isoDay,
  latestRelease,
  recentHighlights,
  releaseProducts,
} from '@/data/releases';
import { useLiveReleases } from '@/data/liveReleases';
import iconAnvira from '@/assets/anvira/icon-anvira.svg';
import iconAnviraNotes from '@/assets/anvira-notes/icon-anvira-notes.webp';
import notesEditor from '@/assets/home/notes-editor.webp';
import notesStudy from '@/assets/home/notes-study.webp';
import anviraChanges from '@/assets/home/anvira-changes.webp';
import phoneStudy from '@/assets/anvira-notes/mobile/phone-study.jpg';
import phoneFlashcard from '@/assets/anvira-notes/mobile/phone-flashcard.jpg';
import '@/assets/fonts/north-star/archivo.css';
import './home.css';

const DISCORD = 'https://discord.com/invite/bEVhPqTGCj';

const revealUp = {
  hidden: { opacity: 0, y: 26 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } },
};

const Reveal = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <motion.div
    className={className}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, margin: '-60px' }}
    variants={revealUp}
  >
    {children}
  </motion.div>
);

/** Entrance order in the hero (see .lh-rise in home.css). */
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties;

/* ------------------------------------------------------------------ */
/* Everything we're working on. Add a row here when something new      */
/* starts; the "What's new" list below fills itself.                   */
/* ------------------------------------------------------------------ */

const WORK: { group: string; rows: { name: string; body: string; status: string; to: string }[] }[] = [
  {
    group: 'Apps',
    rows: [
      {
        name: 'Anvira Notes',
        body: 'Take notes, then turn them into flashcards, quizzes and graded mock exams.',
        status: 'Windows, iPhone, iPad, Android',
        to: '/anvira-notes',
      },
      {
        name: 'Anvira',
        body: 'Chat with AI, or point it at a project and let it plan, write and check the code.',
        status: 'Windows',
        to: '/anvira',
      },
    ],
  },
  {
    group: 'Infrastructure',
    rows: [
      {
        name: 'Anvira Runtime',
        body: 'The engine under both Windows apps. It runs AI models on your own graphics card or processor.',
        status: 'Included with the apps',
        to: '/anvira#runtime',
      },
      {
        name: 'The stack',
        body: 'The parts around the model: ORCHA plans the work, Nomi remembers, AICL carries the messages.',
        status: 'For developers',
        to: '/stack',
      },
    ],
  },
  {
    group: 'Research',
    rows: [
      {
        name: 'The North Star Project',
        body: 'Our long-term mission: find out how much more intelligence AI models can give us.',
        status: 'Underway',
        to: '/north-star',
      },
      {
        name: 'Papers and reports',
        body: 'What we’ve learned about running AI locally and building it from separate parts.',
        status: `${archive.length} free to read`,
        to: '/archive',
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* What's new: the current release of every app, straight from the     */
/* release feed, plus the newest North Star update.                    */
/* ------------------------------------------------------------------ */

// Hand-written copy for specific versions and North Star updates. When something
// newer is out before this is updated, the row falls back to its own text.
const NEWS_COPY: Record<string, string> = {
  'north-star@research-is-open':
    'Our first open programme studies what small models can really do. Anyone can apply, from anywhere.',
  'north-star@going-public':
    'Our long-term research has its own home, where progress, results and failed experiments are all posted.',
  'anvira-notes@1.2.55':
    'Clearer menus and dialogs, on top of one look for the whole app and a new lecture recorder.',
  'anvira@1.0.1': 'Anvira and its runtime now update from one button, and an account is optional.',
  'anvira-runtime@1.0.4': 'Loading a model can no longer freeze your PC.',
  'anvira-notes-android@1.2.9': 'A new app icon, after clearer recordings in noisy rooms and smoother motion.',
  'anvira-notes-ios@1.2.9': 'Pochi Club is redesigned, and Pochi now lives on the Study screen too.',
};

const getNews = () => {
  const [update] = northStarUpdates;
  return [
    {
      key: 'north-star',
      title: update.title,
      body: NEWS_COPY[`north-star@${update.id}`] ?? update.body[0],
      iso: update.date,
      date: formatNorthStarDate(update.date),
      to: `/north-star#${update.id}`,
    },
    ...releaseProducts.map((p) => {
      const r = latestRelease(p.id);
      const highlights = recentHighlights(p.id, 3).map((h) => `${h.text.replace(/\.$/, '')}.`);
      return {
        key: p.id as string,
        title: `${p.name} ${r.version}`,
        body: NEWS_COPY[`${p.id}@${r.version}`] ?? (highlights.join(' ') || r.summary || 'Read what changed.'),
        iso: isoDay(r.date),
        date: formatReleaseDate(r.date),
        to: `/releases/${p.id}`,
      };
    }),
  ].sort((a, b) => b.iso.localeCompare(a.iso));
};

const allReleases = releaseProducts.flatMap((p) => p.releases.map((r) => r.date)).sort();
const releaseDays = Math.max(
  1,
  Math.round((Date.parse(allReleases[allReleases.length - 1]) - Date.parse(allReleases[0])) / 86_400_000),
);

const researchHighlights = [
  'localhousellm-master-report',
  'kv-cache-optimization',
  'five-layer-execution-stack',
  'adaptive-modular-ai',
]
  .map((slug) => getEntry(slug))
  .filter((e): e is NonNullable<typeof e> => Boolean(e));

/* ------------------------------------------------------------------ */

const Hero = () => {
  const [newest] = getNews();
  return (
    <section className="lh-hero">
      <div className="lh-shell">
        <Link to={newest.to} className="lh-announce lh-rise">
          <span className="lh-announce__tag">New</span>{' '}
          <span className="lh-announce__text">{newest.title}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <div className="lh-hero__top">
          <h1>
            <span className="lh-rise">We build AI that runs on</span>{' '}
            <span className="lh-rise" style={delay(90)}>
              <span className="lh-draw" style={delay(700)}>
                your own devices
              </span>
              , and
            </span>{' '}
            <span className="lh-rise" style={delay(180)}>
              <span className="lh-draw" style={delay(850)}>
                belongs
              </span>{' '}
              to you.
            </span>
          </h1>
          <div className="lh-hero__aside lh-rise" style={delay(260)}>
            <p>
              LocalHouseLLM makes free apps for studying and coding, the engine that runs them on your own hardware,
              and open research into getting more intelligence out of AI models.
            </p>
            <div className="lh-actions">
              <a href="#apps" className="lh-button lh-button--primary">
                Get the free apps
              </a>
              <a href="#work" className="lh-button lh-button--ghost">
                See everything we do
              </a>
            </div>
          </div>
        </div>

        <div className="lh-stage lh-rise" style={delay(360)}>
          <SignalField tone="day" className="lh-stage__field" />
          <div className="lh-stage__item lh-stage__item--notes">
            <img
              src={notesEditor}
              width={1400}
              height={790}
              alt="Anvira Notes on Windows, with a biology page about cell respiration open"
            />
          </div>
          <div className="lh-stage__item lh-stage__item--anvira">
            <img
              src={anviraChanges}
              width={1400}
              height={768}
              alt="Anvira after building a Snake game, with each changed file listed and an Undo button beside it"
            />
          </div>
          <div className="lh-stage__item lh-stage__item--phone">
            <img
              src={phoneStudy}
              width={786}
              height={1586}
              alt="Anvira Notes on a phone, showing nine flashcards due today"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

const WorkSection = () => (
  <section className="lh-section lh-section--first" id="work">
    <div className="lh-shell">
      <Reveal className="lh-intro">
        <h2>Everything we’re working on</h2>
        <p>Two free apps, the technology underneath them, and research to make AI on ordinary hardware better.</p>
      </Reveal>
      <div className="lh-work">
        {WORK.map((g) => (
          <Reveal key={g.group} className="lh-work__group">
            <h3>{g.group}</h3>
            <ul>
              {g.rows.map((row) => (
                <li key={row.name}>
                  <Link to={row.to}>
                    <span className="lh-work__name">
                      {row.to === '/north-star' && <NorthStarMark small />}
                      {row.name}
                      <span className="sr-only">: </span>
                    </span>
                    <span className="lh-work__body">{row.body} </span>
                    <span className="lh-work__status">{row.status}</span>
                    <ArrowRight className="lh-work__arrow" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const APPS: { id: ProductId; name: string; to: string; description: string }[] = [
  {
    id: 'anvira-notes',
    name: 'Anvira Notes',
    to: '/anvira-notes',
    description:
      'Notes and a study coach in one free app: flashcards, quizzes and graded mock exams made from your own notes, with Google Docs and Notion sync and study groups.',
  },
  {
    id: 'anvira',
    name: 'Anvira',
    to: '/anvira',
    description:
      'A free local AI chat and coding agent: point it at a project folder and it plans, writes and verifies the work, with every change a diff you can undo.',
  },
];

const AppHead = ({ id, name, icon }: { id: ProductId; name: string; icon: string }) => {
  const r = latestRelease(id);
  return (
    <div className="lh-app__head">
      <img src={icon} alt="" width={48} height={48} />
      <div>
        <h3>{name}</h3>
        <p>
          Version {r.version} for Windows 10 and 11{r.installer ? `, ${formatSize(r.installer.size)}` : ''}
        </p>
      </div>
    </div>
  );
};

const AppsSection = () => (
  <section className="lh-section lh-section--line" id="apps">
    <div className="lh-shell">
      <Reveal className="lh-intro">
        <h2>Two apps you can use today</h2>
        <p>Both are free, and once set up, both work offline.</p>
      </Reveal>

      <Reveal>
        <article className="lh-app" id="anvira-notes">
          <div className="lh-app__copy">
            <AppHead id="anvira-notes" name="Anvira Notes" icon={iconAnviraNotes} />
            <p className="lh-app__lead">Write your notes once. Then let them teach you.</p>
            <p className="lh-app__body">
              Your own pages, slides and lecture recordings become flashcards, quizzes and mock exams with a real
              grade. It syncs with Google Docs and Notion, and has study groups built in.
            </p>
            <div className="lh-actions">
              <DownloadButton product="anvira-notes" label="Download for Windows" className="lh-button lh-button--primary" />
              <Link to="/anvira-notes" className="lh-button lh-button--ghost">
                Explore Anvira Notes
              </Link>
            </div>
            <p className="lh-app__also">
              Also on <Link to="/anvira-notes/mobile">iPhone and iPad</Link> and{' '}
              <Link to="/anvira-notes/mobile#android">Android</Link>
            </p>
          </div>
          <div className="lh-app__visual">
            <img
              className="lh-app__window"
              src={notesStudy}
              width={1400}
              height={790}
              loading="lazy"
              alt="The Study screen in Anvira Notes, with a lesson path, daily goal and streak"
            />
            <img
              className="lh-app__phone"
              src={phoneFlashcard}
              width={786}
              height={1586}
              loading="lazy"
              alt="A flashcard on a phone asking where the Krebs cycle takes place"
            />
          </div>
        </article>
      </Reveal>

      <Reveal>
        <article className="lh-app lh-app--dark" id="anvira">
          <div className="lh-app__copy">
            <AppHead id="anvira" name="Anvira" icon={iconAnvira} />
            <p className="lh-app__lead">An AI that does the work, and shows you every change.</p>
            <p className="lh-app__body">
              Ask it something, or give it a project folder. It reads the code, plans, writes and checks its work, and
              you can undo any of it. In our own testing, a 7B model passed all 21 of our agent checks.
            </p>
            <div className="lh-actions">
              <DownloadButton product="anvira" label="Download for Windows" className="lh-button lh-button--primary" />
              <Link to="/anvira" className="lh-button lh-button--ghost">
                Explore Anvira
              </Link>
            </div>
          </div>
          <div className="lh-app__visual">
            <img
              className="lh-app__window"
              src={anviraChanges}
              width={1400}
              height={768}
              loading="lazy"
              alt="Anvira’s Changes panel, listing added and removed lines for each file"
            />
          </div>
        </article>
      </Reveal>
    </div>
  </section>
);

const HowItWorks = () => (
  <section className="lh-section lh-section--line" id="idea">
    <div className="lh-shell">
      <Reveal className="lh-intro">
        <h2>
          What happens when you <span className="lh-mark">ask</span>
        </h2>
        <p>
          A model is only one part of an intelligent system. We build the other parts too, and keep them separate, so
          each one can be inspected, swapped or improved.
        </p>
      </Reveal>
      <StackFlow />
      <Link to="/stack" className="lh-text-link">
        See the full stack <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  </section>
);

const NorthStarPanel = () => {
  const [update] = northStarUpdates;
  const stage = northStarStages.find((s) => s.state === 'Current priority');
  return (
    <section className="lh-star" aria-labelledby="north-star-heading">
      <Reveal className="lh-star__frame">
        <SignalField className="lh-star__field" />
        <div className="lh-star__content">
          <p className="lh-star__lockup">
            <NorthStarMark />
            The North Star Project
          </p>
          <h2 id="north-star-heading">How much intelligence is still inside the models we have?</h2>
          <p className="lh-star__body">
            Most models are judged on one attempt. Our long-term research asks what the same model can do with more time
            to reason, a memory, and a way to check itself.
          </p>
          <div className="lh-actions">
            <Link to="/north-star" className="lh-star__button lh-star__button--solid">
              See the project
            </Link>
            <Link to="/north-star#help" className="lh-star__button">
              Help the mission
            </Link>
          </div>
        </div>
        <dl className="lh-star__status">
          {stage && (
            <div>
              <dt>Working on now</dt>
              <dd>{stage.name}</dd>
            </div>
          )}
          <div>
            <dt>Latest update, {formatNorthStarDate(update.date)}</dt>
            <dd>
              <Link to={`/north-star#${update.id}`}>{update.title}</Link>
            </dd>
          </div>
        </dl>
      </Reveal>
    </section>
  );
};

const ResearchSection = () => (
  <section className="lh-section">
    <div className="lh-shell">
      <Reveal className="lh-intro">
        <h2>From the lab</h2>
        <p>{archive.length} papers and technical reports, all free to read.</p>
      </Reveal>
      <Reveal>
        <ul className="lh-research-grid">
          {researchHighlights.map((item) => (
            <li key={item.slug}>
              <Link to={`/archive/${item.slug}`} className="lh-research-card">
                <span className="lh-research-card__tag">{item.category}</span>
                <h3>{item.title}</h3>
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>
      <Link to="/archive" className="lh-text-link">
        All research and reports <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  </section>
);

const NewsSection = () => (
  <section className="lh-section lh-section--line" id="updates">
    <div className="lh-shell lh-news">
      <Reveal className="lh-intro">
        <h2>What’s new</h2>
        <p>
          {allReleases.length} releases in {releaseDays} days, each with public notes.
        </p>
        <Link to="/releases" className="lh-text-link">
          All release notes <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </Reveal>
      <Reveal>
        <ul className="lh-news__list">
          {getNews().map((item) => (
            <li key={item.key}>
              <Link to={item.to}>
                <time dateTime={item.iso}>{item.date}</time>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  </section>
);

const FinalSection = () => (
  <section className="lh-final">
    <SignalField tone="day" className="lh-final__field" />
    <div className="lh-shell">
      <ScrollWords
        className="lh-final__title"
        text="At LocalHouseLLM, we build AI infrastructure to serve people who want to own their intelligence."
      />
      <div className="lh-actions">
        <a href="#apps" className="lh-button lh-button--primary">
          Get the free apps
        </a>
        <a href={DISCORD} className="lh-button lh-button--ghost" target="_blank" rel="noopener noreferrer">
          Join us on Discord
        </a>
        <Link to="/about#mission" className="lh-button lh-button--ghost">
          Read our mission
        </Link>
      </div>
    </div>
  </section>
);

const Index = () => {
  useLiveReleases();
  const news = getNews();
  const homeSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': 'https://localhousellm.com/#webpage',
    url: 'https://localhousellm.com/',
    name: 'LocalHouseLLM — Local-First AI Infrastructure, Anvira and Anvira Notes',
    isPartOf: { '@id': 'https://localhousellm.com/#website' },
    about: { '@id': 'https://localhousellm.com/#organization' },
    primaryImageOfPage: 'https://localhousellm.com/og/default.png',
    dateModified: news[0]?.iso,
    mainEntity: {
      '@type': 'ItemList',
      name: 'LocalHouseLLM apps',
      itemListElement: APPS.map((app, i) => {
        const r = latestRelease(app.id);
        return {
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'SoftwareApplication',
            '@id': `https://localhousellm.com${app.to}#app`,
            name: app.name,
            url: `https://localhousellm.com${app.to}`,
            description: app.description,
            applicationCategory: app.id === 'anvira' ? 'DeveloperApplication' : 'EducationApplication',
            operatingSystem: 'Windows 10, Windows 11',
            softwareVersion: r.version,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
        };
      }),
    },
  };

  return (
    <CleanLayout>
      <SEO
        title="LocalHouseLLM — Free Local AI Apps That Run on Your Device"
        description="LocalHouseLLM makes free AI apps that run on your own devices: Anvira Notes for studying and Anvira for coding, plus the engine and open research behind them."
        keywords="LocalHouseLLM, Local House LLM, Anvira, Anvira Notes, Anvira Runtime, North Star Project, local AI, local-first AI, AI notes app, local AI coding agent, AI infrastructure, AICL, ORCHA, Nomi, modular AI"
        modifiedTime={news[0]?.iso}
        canonical="https://localhousellm.com/"
        schema={homeSchema}
      />

      <div className="lhllm-home">
        <Hero />
        <WorkSection />
        <AppsSection />
        <HowItWorks />
        <NorthStarPanel />
        <ResearchSection />
        <NewsSection />
        <FinalSection />
      </div>
    </CleanLayout>
  );
};

export default Index;
