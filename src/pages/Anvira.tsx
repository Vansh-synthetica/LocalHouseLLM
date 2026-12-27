import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

import CleanLayout from '@/components/CleanLayout';
import SEO from '@/components/SEO';
import AgentDemo from '@/components/anvira/AgentDemo';
import AnviraMark from '@/components/anvira/AnviraMark';
import { DownloadButton, InstallerFacts } from '@/components/anvira/AvKit';
import PixelEdge from '@/components/anvira/PixelEdge';
import PixelField from '@/components/anvira/PixelField';
import PullThePlug from '@/components/anvira/PullThePlug';
import { useReveal } from '@/hooks/useReveal';
import { formatReleaseDate, formatSize, getProduct, isoDay, liveRelease, releaseAnchor } from '@/data/releases';
import { useLiveReleases } from '@/data/liveReleases';

import iconAnviraNotes from '@/assets/anvira-notes/icon-anvira-notes.webp';
import shotConversation from '@/assets/anvira/01-conversation-and-agent-run.png';
import shotChanges from '@/assets/anvira/02-changes-diff-and-undo.png';
import shotHome from '@/assets/anvira/03-home.png';
import homeWindow from '@/assets/anvira/home-window.webp';

import '@/assets/fonts/north-star/archivo.css';
import '@/pages/anvira.css';

// Read at render time so a release newer than the build shows up (see liveReleases.ts).
const latest = liveRelease('anvira');
const runtime = liveRelease('anvira-runtime');
const REQUIRES = 'Windows 10 or 11 (64-bit)';

/** Download sizes are for the usual 4-bit files. The verdicts come from our own workflow checks. */
const MODELS = [
  {
    size: '7B',
    gigabytes: 5,
    verdict: 'Trust it with real work',
    body: 'Passed all 21 of our workflow checks, including the ones that edit real files.',
  },
  {
    size: '3B',
    gigabytes: 2,
    verdict: 'Handy, but look it over',
    body: 'Gets through plenty of everyday work. Some jobs still beat it, so read what it changed.',
  },
  {
    size: '1.5B',
    gigabytes: 1,
    verdict: 'Quick answers',
    body: 'Good with text you put in front of it. Don’t hand it a whole project yet.',
  },
];

const ENGINE = [
  {
    title: 'Several jobs at once',
    body: 'Chat keeps answering while a long agent run carries on.',
  },
  {
    title: 'Polite to your PC',
    body: 'It takes only the graphics memory that’s free and leaves two processor threads alone, so your calls and your browser come first.',
  },
  {
    title: 'A second pair of eyes',
    body: 'Small models slip. ORCHA repairs broken tool calls, notices unfinished work and checks the result.',
  },
  {
    title: 'Memory with manners',
    body: 'Nomi keeps what each app learns to itself. Whether apps can share is up to you.',
  },
];

const FAQS = [
  {
    q: 'Is Anvira really free?',
    a: 'Yes. There is no paid version, no license key and no trial that runs out. You download it and it’s yours.',
  },
  {
    q: 'Does it work without the internet?',
    a: 'Yes. Once you have downloaded a model, Chat and Agent both run on your own PC with no connection. You only need the internet to get another model, to update, to sign in, or to use a cloud provider you have added yourself.',
  },
  {
    q: 'What does my PC need?',
    a: 'A 64-bit PC with Windows 10 or 11, about 320 MB for the app, and space for the models you download. An NVIDIA graphics card makes models much faster, but they also run on the processor alone.',
  },
  {
    q: 'Which models can I use?',
    a: 'Any GGUF model. The library inside Anvira searches Hugging Face and marks the ones that fit your hardware. If you prefer a cloud model, you can connect your own provider, such as Anthropic or anything OpenAI-compatible.',
  },
  {
    q: 'How small a model can I get away with?',
    a: 'It depends on the job. In our workflow tests a 7B model passed all 21 checks. A 3B model does a good amount of real work but isn’t reliable at everything yet. A 1.5B model is best kept to questions about notes and text you give it.',
  },
  {
    q: 'What if the agent gets it wrong?',
    a: 'You undo it. Every run opens a Changes panel that shows each file line by line. Undo one file and keep the rest, or press Undo all and the whole run is rolled back.',
  },
  {
    q: 'Do I need an account?',
    a: 'No. Everything works without one, and your chats, files and projects stay on your PC either way.',
  },
  {
    q: 'Why does Windows warn me about the installer?',
    a: 'Because it is not code-signed yet, so Windows SmartScreen doesn’t recognise the publisher. Choose More info, then Run anyway. It installs for your user only and needs no administrator rights. Every release lists its SHA-256 checksum so you can check the file is ours.',
  },
];

const Hero = () => (
  <section className="ax-hero" id="top" data-nav-dark>
    <PixelField alignTo=".ax-hero__mark" className="ax-hero__field" />
    <div className="ax-shell ax-hero__top">
      <div className="ax-hero__copy">
        <h1>Put your PC to work.</h1>
        <p>
          Anvira is an AI agent that lives on your computer. Give it a folder and a job. It writes the files, checks that
          they run, and shows you every line it touched.
        </p>
        <div className="ax-actions">
          <DownloadButton product="anvira" label="Download for Windows" className="ax-btn ax-btn--white" />
          <a href="#demo" className="ax-btn ax-btn--line">
            See it build a game
          </a>
        </div>
        <p className="ax-hero__note">
          Free, with no account to make. Version {latest.version}
          {latest.installer && `, ${formatSize(latest.installer.size)}`}.
        </p>
      </div>
      <AnviraMark onCobalt className="ax-hero__mark" />
    </div>
    <div className="ax-shell" id="demo">
      <AgentDemo />
    </div>
  </section>
);

const Modes = () => (
  <section className="ax-section" id="modes">
    <div className="ax-shell">
      <div className="ax-head" data-reveal>
        <h2>Talk it through, or hand it over.</h2>
        <p>One message box does both. Flip the switch when you’re done talking and want it done.</p>
      </div>
      <div className="ax-modes">
        <article className="ax-mode" data-reveal>
          <div className="ax-mode__scene" aria-hidden="true">
            <p className="ax-say ax-say--you">Why does this loop never stop?</p>
            <p className="ax-say">
              <code>i</code> only goes up inside the <code>if</code>. Move it out and it ends.
            </p>
          </div>
          <h3>Chat</h3>
          <p>For thinking out loud. Paste an error, ask what a file does, or argue about an idea.</p>
        </article>
        <article className="ax-mode ax-mode--agent" data-reveal style={{ '--d': 1 } as CSSProperties}>
          <div className="ax-mode__scene" aria-hidden="true">
            <ol className="ax-climb">
              {['Read', 'Plan', 'Write', 'Run', 'Check'].map((step, i) => (
                <li key={step} style={{ '--i': i } as CSSProperties}>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <h3>Agent</h3>
          <p>For getting it done. It reads the folder, writes the files, runs them, and reports back in plain words.</p>
        </article>
      </div>
      <figure className="ax-shot" data-reveal>
        <img
          src={homeWindow}
          width={1600}
          height={878}
          loading="lazy"
          alt="Anvira's start screen: one message box with a project folder, a model picker and a switch between Chat and Agent."
        />
        <figcaption>
          Each project keeps its own conversations. Teach Anvira your rules once, save the jobs you repeat as skills, and
          put the ones you forget on a schedule.
        </figcaption>
      </figure>
    </div>
  </section>
);

const Models = () => (
  <section className="ax-section ax-models" id="models">
    <div className="ax-shell">
      <div className="ax-head" data-reveal>
        <h2>Pick a brain that fits.</h2>
        <p>
          Models come in sizes. Bigger ones think better and take more room, so here’s an honest guide to how far you can
          trust each one.
        </p>
      </div>
      <ul className="ax-models__list">
        {MODELS.map((m, i) => (
          <li key={m.size} data-reveal style={{ '--d': i } as CSSProperties}>
            <b className="ax-models__size">{m.size}</b>
            <div>
              <h3>{m.verdict}</h3>
              <p>{m.body}</p>
              {i === 0 && (
                <span className="ax-checks" role="img" aria-label="21 of 21 checks passed">
                  {Array.from({ length: 21 }, (_, n) => (
                    <i key={n} style={{ '--i': n } as CSSProperties} />
                  ))}
                </span>
              )}
            </div>
            <span className="ax-models__disk">
              <span aria-hidden="true">
                {Array.from({ length: m.gigabytes }, (_, n) => (
                  <i key={n} />
                ))}
              </span>
              About {m.gigabytes} GB on disk
            </span>
          </li>
        ))}
      </ul>
      <p className="ax-models__foot" data-reveal>
        Not sure which one? The library inside Anvira marks the models that suit your PC. It searches Hugging Face, runs any
        GGUF file, and works with or without an NVIDIA card.
      </p>
    </div>
    <PixelEdge className="ax-edge--navy" />
  </section>
);

const Offline = () => (
  <section className="ax-section ax-night" id="offline">
    <div className="ax-shell">
      <div className="ax-head" data-reveal>
        <h2>Pull the plug. It keeps going.</h2>
        <p>
          The model, your files and your chats all live on your PC. They only reach a cloud if you connect one yourself.
        </p>
      </div>
      <PullThePlug />
    </div>
    <PixelEdge className="ax-edge--pale" />
  </section>
);

const Runtime = () => (
  <section className="ax-section" id="runtime">
    <div className="ax-shell">
      <div className="ax-head" data-reveal>
        <h2>One engine under everything.</h2>
        <p>
          Anvira Runtime loads the model and does the heavy lifting. Anvira uses it, Anvira Notes uses it, and so can
          anything you build. It’s already in the installer.
        </p>
      </div>

      <div className="ax-engine" data-reveal>
        <ul className="ax-engine__apps">
          <li>
            <AnviraMark /> <b>Anvira</b>
          </li>
          <li>
            <img src={iconAnviraNotes} alt="" width={36} height={36} loading="lazy" />{' '}
            <Link to="/anvira-notes">
              Anvira Notes <ArrowRight aria-hidden="true" />
            </Link>
          </li>
          <li>
            <code>{'{ }'}</code> <b>Your own app</b> <span>From Python, TypeScript or the command line</span>
          </li>
        </ul>
        <div className="ax-engine__wires" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="ax-engine__core">
          <h3>Anvira Runtime</h3>
          <p>
            Version {runtime.version}, {formatReleaseDate(runtime.date)}
          </p>
          <pre>
            <code>anvira config set models.parallel 2</code>
          </pre>
          <p>One command per setting. This one lets it handle two requests at once.</p>
          <Link to="/releases/anvira-runtime">
            Release notes <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>

      <dl className="ax-facts">
        {ENGINE.map((f, i) => (
          <div key={f.title} data-reveal style={{ '--d': i % 2 } as CSSProperties}>
            <dt>{f.title}</dt>
            <dd>{f.body}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

const Questions = () => (
  <section className="ax-section ax-faq" id="faq">
    <div className="ax-shell">
      <h2>Before you download</h2>
      <div>
        {FAQS.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </div>
    <PixelEdge className="ax-edge--cobalt" />
  </section>
);

const Download = () => (
  <section className="ax-get" id="download">
    <PixelField alignTo=".ax-get__mark" className="ax-hero__field" />
    <div className="ax-shell">
      <div className="ax-get__top">
        <div>
          <h2>Ready when you are.</h2>
          <div className="ax-actions">
            <DownloadButton product="anvira" label={`Download Anvira ${latest.version}`} className="ax-btn ax-btn--white" />
            <a href={latest.url} target="_blank" rel="noopener noreferrer" className="ax-btn ax-btn--line">
              View on GitHub <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
        <AnviraMark onCobalt className="ax-get__mark" />
      </div>
      <ol className="ax-steps">
        <li>
          <h3>Install it</h3>
          <p>
            Windows will warn you, because the installer isn’t code-signed yet. Choose <b>More info</b>, then{' '}
            <b>Run anyway</b>. It needs no admin rights.
          </p>
        </li>
        <li>
          <h3>Choose a model</h3>
          <p>Take one that’s marked as a good fit and let it download. After that you can go offline.</p>
        </li>
        <li>
          <h3>Give it a job</h3>
          <p>Start small, like “add a dark mode”. If you don’t like what comes back, undo it.</p>
        </li>
      </ol>
      <InstallerFacts product="anvira" requires={REQUIRES} className="ax-installer" />
      <p className="ax-get__notes">
        <Link to={`/releases/anvira#${releaseAnchor('anvira', latest.version)}`}>
          What’s new in {latest.version} <ArrowRight aria-hidden="true" />
        </Link>
      </p>
    </div>
  </section>
);

const Anvira = () => {
  useLiveReleases();
  const animated = useReveal('.ax');
  return (
    <CleanLayout className={`ax ${animated ? 'ax-anim' : ''}`}>
      <SEO
        title="Anvira — Free Local AI Coding Agent & Chat App for Windows"
        description="Put your PC to work. Anvira is a free AI coding agent and chat app for Windows that runs on your own computer, works offline, and lets you undo every change."
        ogImage="/og/anvira.png"
        ogImageAlt="Anvira — a free local AI chat and coding agent for Windows"
        ogImageWidth={1200}
        ogImageHeight={630}
        modifiedTime={latest.date}
        keywords="Anvira, Anvira AI, Anvira Runtime, local AI agent, local coding assistant, offline AI coding agent, AI agent for Windows, local-first AI, GGUF models, llama.cpp, local LLM app, AI pair programmer, local AI infrastructure, ORCHA agent orchestration, Python SDK, TypeScript SDK, LocalHouseLLM"
        canonical="https://localhousellm.com/anvira"
        schema={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'SoftwareApplication',
              '@id': 'https://localhousellm.com/anvira#app',
              name: 'Anvira',
              alternateName: 'Anvira AI Agent',
              applicationCategory: 'DeveloperApplication',
              operatingSystem: 'Windows 10, Windows 11',
              softwareVersion: latest.version,
              datePublished: isoDay(getProduct('anvira').releases.at(-1)!.date),
              dateModified: isoDay(latest.date),
              releaseNotes: 'https://localhousellm.com/releases/anvira',
              softwareRequirements: 'Windows 10 or 11 (64-bit). NVIDIA GPU optional.',
              ...(latest.installer && {
                downloadUrl: latest.installer.url,
                fileSize: formatSize(latest.installer.size),
              }),
              installUrl: 'https://localhousellm.com/anvira#download',
              screenshot: [shotHome, shotConversation, shotChanges].map((src) =>
                src.startsWith('http') ? src : `https://localhousellm.com${src}`,
              ),
              image: 'https://localhousellm.com/og/anvira.png',
              isAccessibleForFree: true,
              description:
                'Anvira is a free, local-first chat and coding agent that runs local GGUF models via llama.cpp with GPU acceleration, with a reviewable diff and undo for every agent-made change.',
              featureList: [
                'Chat and Agent modes in one composer',
                'Project-aware conversations',
                'Per-file diff review with undo',
                'Local GGUF models via llama.cpp with GPU acceleration',
                'Built-in Hugging Face model library',
                'Optional cloud provider support',
                'Self-updating app and runtime',
                'Scheduled tasks, rules and skills',
                'Persistent, permissioned memory (Nomi)',
                'Local API, CLI and Python/TypeScript SDKs (Anvira Runtime)',
              ],
              url: 'https://localhousellm.com/anvira',
              publisher: { '@id': 'https://localhousellm.com/#organization' },
              author: { '@id': 'https://localhousellm.com/#organization' },
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
            },
            {
              '@type': 'FAQPage',
              '@id': 'https://localhousellm.com/anvira#faq',
              mainEntity: FAQS.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'LocalHouseLLM', item: 'https://localhousellm.com/' },
                { '@type': 'ListItem', position: 2, name: 'Anvira', item: 'https://localhousellm.com/anvira' },
              ],
            },
          ],
        }}
      />

      <Hero />
      <Modes />
      <Models />
      <Offline />
      <Runtime />
      <Questions />
      <Download />
    </CleanLayout>
  );
};

export default Anvira;
