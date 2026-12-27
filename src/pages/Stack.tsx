import { useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

import CleanLayout from '@/components/CleanLayout';
import SEO from '@/components/SEO';
import Words from '@/components/northstar/Words';
import PartFigure, { type PartId } from '@/components/stack/PartFigure';
import StackField from '@/components/stack/StackField';
import { useBlackPage } from '@/hooks/useBlackPage';
import { useReveal } from '@/hooks/useReveal';

import '@/assets/fonts/north-star/archivo.css';
import '@/pages/north-star.css';
import '@/pages/stack.css';

const ALONE: { who: string; what: string }[] = [
  { who: 'You', what: '“Add a high score to my snake game.”' },
  { who: 'Model', what: '“Here’s some code you could try.”' },
  { who: 'You', what: 'Look for the right file.' },
  { who: 'You', what: 'Paste the code in.' },
  { who: 'You', what: 'Run the game. It crashes.' },
  { who: 'You', what: 'Copy the error and ask again.' },
  { who: 'You', what: 'Repeat until it works.' },
];

const TRACE: { who: string; what: string }[] = [
  { who: 'You', what: '“Add a high score to my snake game.”' },
  { who: 'ORCHA', what: 'Splits it into steps: find the files, add the score, run the game.' },
  { who: 'Nomi', what: 'Points out that you like comments in your code.' },
  { who: 'Model', what: 'Writes the change.' },
  { who: 'ORCHA', what: 'Runs the game. It crashes, so the error goes back to the model.' },
  { who: 'Model', what: 'Fixes it.' },
  { who: 'Anvira', what: 'Shows you a working game and every line that changed.' },
];

const PARTS: { id: PartId; name: string; lead: string; body: ReactNode; more?: { to: string; label: string } }[] = [
  {
    id: 'orcha',
    name: 'ORCHA',
    lead: 'Plans the work and uses the tools.',
    body: (
      <>
        <p>
          Big jobs trip up small models. ORCHA cuts the job into steps, gives the model one at a time and checks each
          result. If a step fails, it tries again or changes the plan.
        </p>
        <p id="tools">
          It also does what the model can’t do alone: read and edit files, search, run commands and use Git.
        </p>
      </>
    ),
  },
  {
    id: 'memory',
    name: 'Nomi',
    lead: 'Remembers what matters.',
    body: (
      <p>
        A model forgets everything when a chat ends. Nomi saves the useful parts, like how you want things written or
        what a project is for, and brings them back when they’re needed. It’s all stored on your PC.
      </p>
    ),
  },
  {
    id: 'modules',
    name: 'The model',
    lead: 'Does the thinking.',
    body: (
      <p>
        You choose it. Any GGUF model works, from a 1 GB one up to the largest your PC can hold. When a better one comes
        out, swap it in. The rest of the stack stays the same.
      </p>
    ),
    more: { to: '/anvira#models', label: 'Which model should I pick?' },
  },
  {
    id: 'aicl',
    name: 'AICL',
    lead: 'Lets the parts talk to each other.',
    body: (
      <p>
        AICL is a small message format we designed for AI programs. Each message carries a checksum, so if one arrives
        damaged it’s rejected instead of acted on.
      </p>
    ),
  },
  {
    id: 'runtime',
    name: 'Runtime',
    lead: 'Runs all of it on your PC.',
    body: (
      <p>
        Anvira Runtime puts the model on your NVIDIA graphics card or your processor, restarts anything that stops and
        leaves room for your other programs. It comes with both Windows apps and only runs while one of them is open.
      </p>
    ),
    more: { to: '/anvira#runtime', label: 'More about the runtime' },
  },
];

const RULES = [
  { title: 'Closed to the outside', body: 'The runtime only answers programs on your own PC, and each app needs its own key.' },
  { title: 'You pick the folder', body: 'An agent works in the project folder you give it.' },
  { title: 'Nothing changes in secret', body: 'Anvira lists every file it touched, line by line, and you can undo any of it.' },
  { title: 'Memories stay apart', body: 'What one app learns stays with that app, unless you allow it to share.' },
];

const KITS = [
  {
    name: 'ORCHA',
    body: 'Build your own agent with real tools. It works with Ollama, LM Studio, llama.cpp and anything else that speaks the OpenAI API.',
    install: 'pip install "localhousellm-orcha[local] @ git+https://github.com/Vansh-synthetica/orcha"',
    licence: 'MIT licence',
    repo: 'https://github.com/Vansh-synthetica/orcha',
  },
  {
    name: 'AICL',
    body: 'Send small, checked messages between AI programs. The Python package has no dependencies, and there’s a Rust core when you want more speed.',
    install: 'pip install "localhousellm-aicl @ git+https://github.com/Vansh-synthetica/aicl"',
    licence: 'MPL-2.0 licence',
    repo: 'https://github.com/Vansh-synthetica/aicl',
  },
];

const at = (i: number) => ({ '--i': i }) as CSSProperties;

const InstallCommand = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* no clipboard access: the text can still be selected */
    }
  };
  return (
    <div className="st-code">
      <pre>
        <code>{text}</code>
      </pre>
      <button type="button" onClick={copy} aria-live="polite">
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
};

const Stack = () => {
  const animated = useReveal('.ns');
  useBlackPage();

  return (
    <CleanLayout className={animated ? 'ns st ns-anim' : 'ns st'}>
      <SEO
        title="The LocalHouseLLM Stack — ORCHA, Nomi, AICL and Anvira Runtime"
        description="What turns a local AI model into an agent: ORCHA plans the work, Nomi remembers, AICL connects the parts and Anvira Runtime runs it all on your own PC."
        canonical="https://localhousellm.com/stack"
        keywords="LocalHouseLLM stack, local AI stack, ORCHA, AICL, Nomi, Anvira Runtime, local AI agents, AI orchestration, AI memory, run AI on your own PC"
        schema={{
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: 'The LocalHouseLLM stack: what turns a model into an agent',
          about: 'Local AI infrastructure',
          author: { '@id': 'https://localhousellm.com/#organization' },
          publisher: { '@id': 'https://localhousellm.com/#organization' },
          url: 'https://localhousellm.com/stack',
        }}
      />

      <section className="st-hero">
        <div className="ns-shell st-hero__inner ns-hero">
          <div className="st-hero__copy">
            <h1>
              <Words>What turns a model into an agent.</Words>
            </h1>
            <p>
              On its own, an AI model can only write an answer. Our stack gives it a plan, a memory and tools, and runs
              all of it on your own PC.
            </p>
            <div className="ns-actions">
              <a href="#how" className="ns-btn">
                See the difference
              </a>
              <a href="#build" className="ns-btn ns-btn--line">
                <span>Build with it</span>
              </a>
            </div>
          </div>
          <StackField />
        </div>
      </section>

      <section className="ns-section" id="how">
        <div className="ns-shell">
          <h2 data-reveal>
            <Words>Same model. Same request. Very different result.</Words>
          </h2>
          <div className="st-compare">
            <div className="st-alone">
              <h3>The model alone</h3>
              <ol className="st-trace">
                {ALONE.map((s, i) => (
                  <li key={i}>
                    <b>{s.who}</b> <span>{s.what}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="st-with">
              <h3>The model with our stack</h3>
              <ol className="st-trace" data-reveal>
                {TRACE.map((s, i) => (
                  <li key={i} style={at(i)}>
                    <b>{s.who}</b> <span>{s.what}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <p className="ns-quiet st-compare__note">An example, to show who does what.</p>
        </div>
      </section>

      <section className="ns-section" id="parts">
        <div className="ns-shell">
          <h2 data-reveal>
            <Words>Five parts, one job each</Words>
          </h2>
          <ul className="ns-directions st-parts">
            {PARTS.map((p) => (
              <li key={p.id} id={p.id} data-reveal>
                <h3>{p.name}</h3>
                <div>
                  <p className="ns-directions__lead">{p.lead}</p>
                  {p.body}
                  {p.more && (
                    <p>
                      <Link to={p.more.to} className="ns-link">
                        {p.more.label}
                      </Link>
                    </p>
                  )}
                </div>
                <PartFigure id={p.id} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ns-section" id="safety">
        <div className="ns-shell">
          <h2 data-reveal>
            <Words>You stay in charge</Words>
          </h2>
          <ul className="st-rules">
            {RULES.map((r) => (
              <li key={r.title}>
                <h3>{r.title}</h3>
                <p>{r.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ns-section" id="build">
        <div className="ns-shell">
          <h2 data-reveal>
            <Words>Build with it</Words>
          </h2>
          <p className="ns-intro">
            Two parts are open source, and each works without the rest of the stack. You need Python and Git to install
            them.
          </p>
          <ul className="ns-ways">
            {KITS.map((k) => (
              <li key={k.name}>
                <h3>{k.name}</h3>
                <p>{k.body}</p>
                <InstallCommand text={k.install} />
                <span className="st-kit__foot">
                  <a href={k.repo} className="ns-link">
                    {k.name} on GitHub
                  </a>{' '}
                  <span>{k.licence}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="st-end">
            <p>
              Making an app of your own? Anvira Runtime has a local API, with kits for Python and TypeScript. The runtime
              and Nomi are free with our apps but don’t have an open-source licence yet.
            </p>
            <Link to="/docs" className="ns-btn">
              Read the docs
            </Link>
          </div>
        </div>
      </section>
    </CleanLayout>
  );
};

export default Stack;
