import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import CleanLayout from '@/components/CleanLayout';
import SEO from '@/components/SEO';
import ClaimFigure, { type ClaimKind } from '@/components/northstar/ClaimFigure';
import NorthStarMark from '@/components/northstar/NorthStarMark';
import ResearchMenu from '@/components/northstar/ResearchMenu';
import { Status } from '@/components/northstar/ResearchParts';
import SignalField from '@/components/northstar/SignalField';
import { useBlackPage } from '@/hooks/useBlackPage';
import { useReveal } from '@/hooks/useReveal';
import Words from '@/components/northstar/Words';
import {
  formatNorthStarDate,
  northStarExperiments,
  northStarSetup,
  northStarStages,
  northStarStarted,
  northStarUpdates,
  type NorthStarUpdate,
} from '@/data/northStar';
import { opportunities, opportunityPath, projects } from '@/data/northStarResearch';
import '@/assets/fonts/north-star/archivo.css';
import './north-star.css';
import './northstar/research.css';

const EMAIL = 'contact@localhousellm.com';
const DISCORD = 'https://discord.com/invite/bEVhPqTGCj';
const GITHUB = 'https://github.com/LocalHouseLLM';

const claims: { kind: ClaimKind; name: string; body: string; examples: string }[] = [
  {
    kind: 'extraction',
    name: 'Capability extraction',
    body: 'Better use of the weights the model already has.',
    examples: 'More time to reason, a second look at its answer, a different way of decoding.',
  },
  {
    kind: 'augmentation',
    name: 'System augmentation',
    body: 'Added ability that comes from outside the model.',
    examples: 'Memory, retrieval, tools, an independent check.',
  },
  {
    kind: 'development',
    name: 'Model development',
    body: 'New or stronger ability in the trained weights themselves.',
    examples: 'Fine-tuning, reinforcement learning, distillation.',
  },
  {
    kind: 'composition',
    name: 'Capability composition',
    body: 'What several models can do together.',
    examples: 'Specialist networks, expert routing, coordination between models.',
  },
];

const directions = [
  {
    name: 'Discover',
    lead: 'Find what a model can already do.',
    body: 'Does it have reasoning ability that ordinary prompting never triggers? Do different decoding strategies bring out different skills? What do standard benchmarks miss?',
  },
  {
    name: 'Amplify',
    lead: 'Get more from the same weights.',
    body: 'Adaptive compute, recursive reasoning, search across several candidate answers, better use of memory and context, and checking work as it happens.',
  },
  {
    name: 'Develop',
    lead: 'Teach the model something new.',
    body: 'Fine-tuning, reinforcement learning, self-distillation, synthetic data and continual learning, including training on experience the system has verified.',
  },
  {
    name: 'Combine',
    lead: 'Put different strengths together.',
    body: 'Mixture-of-experts, routing between models, specialist networks, shared representations and models that work across text, images and sound.',
  },
  {
    name: 'Economise',
    lead: 'Get more from every watt.',
    body: 'Quantization, memory-efficient inference, smarter scheduling and work tuned to the CPU, GPU or NPU it runs on. Useful ability per unit of time, money, memory and energy.',
  },
];

const sizes = [
  { range: 'Under 1B', name: 'Tiny' },
  { range: '1B to 4B', name: 'Small', here: true },
  { range: '5B to 14B', name: 'Medium' },
  { range: '30B to 70B', name: 'Large' },
  { range: '100B and up', name: 'Very large' },
  { range: 'Frontier', name: 'Whatever comes next' },
];

const rules = [
  ['No model-size prejudice.', 'We study small and large models alike.'],
  ['No architecture prejudice.', 'Transformers may not be the final answer.'],
  ['No loyalty to a method.', 'If it fails the test, it goes, however much work went in.'],
  ['No borrowed credit.', 'We name the researchers who got there first.'],
  ['No inflated results.', 'Passing a software test is not a gain in capability.'],
  ['No single-benchmark claims.', 'A gain has to carry over to new tasks.'],
  ['No free compute.', 'Every gain is reported with what it cost.'],
  ['No hidden failures.', 'Negative results are published too.'],
  ['No confusing tools with intelligence.', 'We say where an improvement came from.'],
  ['No permanent design.', 'North Star can replace any of its own methods.'],
];

const problems = [
  'With exactly the same compute, can a better way of spending it beat simply trying again?',
  'Why do learned skills make some models better and others worse?',
  'Can a small model improve its own setup, on a home computer, without help from a bigger one?',
  'Does a strategy found on one architecture survive the move to another?',
  'Do training and harness design achieve more together than either does alone?',
  'Can adaptive depth, recurrence or expert routing reach the same ability with less work?',
];

const mail = (subject: string, body: string) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(`North Star: ${subject}`)}&body=${encodeURIComponent(body)}`;

const openResearch = opportunities.filter((o) => o.status === 'Open');

const ways: { name: string; body: string; cta: string; href?: string; to?: string }[] = [
  {
    name: 'Join the research',
    body: 'Apply for an open programme, agree on a task and work through it with us. You don’t need a degree or a lab.',
    cta: 'See open research',
    to: '/north-star/opportunities',
  },
  {
    name: 'Write a task',
    body: 'We wrote all 52 tasks in our benchmark ourselves. It needs tasks from people who aren’t us, in any field you know well.',
    cta: 'Send a task',
    href: mail('a benchmark task', 'The task:\n\nThe correct answer, and how to check it:\n\nWhy a model might get it wrong:\n'),
  },
  {
    name: 'Challenge the science',
    body: 'Point us to prior work we missed, a flaw in a hypothesis or a result you couldn’t repeat.',
    cta: 'Send a challenge',
    to: '/north-star/submit',
  },
  {
    name: 'Run it on your hardware',
    body: 'We test on one 4 GB graphics card. Results from other machines tell us whether a gain is real.',
    cta: 'Offer a machine',
    to: '/north-star/apply?area=hardware',
  },
];

const success = [
  ['Better use', 'Models do clearly better when the same compute is spent more wisely.'],
  ['New ability', 'Experience, training and architecture take a model past where it began.'],
  ['Methods that travel', 'What we find works across models, architectures and tasks.'],
  ['New understanding', 'The field sees the link between models, computation and intelligence differently.'],
];

const VISIBLE_UPDATES = 8;

/** Position in a sequence, for staggered animation delays in the stylesheet. */
const at = (i: number) => ({ '--i': i }) as CSSProperties;

const Update = ({ update }: { update: NorthStarUpdate }) => (
  <li id={update.id} className="ns-update">
    <div className="ns-update__meta">
      <time dateTime={update.date}>{formatNorthStarDate(update.date)}</time>
      <span data-kind={update.kind}>{update.kind}</span>
    </div>
    <div className="ns-update__body">
      <h3>
        <a href={`#${update.id}`}>{update.title}</a>
      </h3>
      {update.body.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {update.link && (
        <Link className="ns-link" to={update.link.to}>
          {update.link.label}
        </Link>
      )}
    </div>
  </li>
);

const NorthStar = () => {
  const latest = northStarUpdates[0];
  const earlier = northStarUpdates.slice(VISIBLE_UPDATES);
  const finished = northStarExperiments.filter((e) => e.state === 'Done').length;

  const animated = useReveal('.ns');

  useBlackPage();

  return (
    <CleanLayout className={animated ? 'ns ns-anim' : 'ns'}>
      <SEO
        title="The North Star Project: Maximum Intelligence Extraction | LocalHouseLLM"
        description="North Star is LocalHouseLLM's long-term research into how much more AI models can do than ordinary use reveals. See the work, follow updates and help."
        canonical="https://localhousellm.com/north-star"
        ogImage="https://localhousellm.com/og/north-star.png"
        ogImageAlt="The North Star Project: extract every bit of intelligence we can possibly get"
        ogImageWidth={1200}
        ogImageHeight={630}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'ResearchProject',
          '@id': 'https://localhousellm.com/north-star#project',
          name: 'The North Star Project',
          alternateName: 'Maximum Intelligence Extraction',
          url: 'https://localhousellm.com/north-star',
          foundingDate: northStarStarted,
          logo: 'https://localhousellm.com/images/north-star-project-logo.png',
          image: [
            'https://localhousellm.com/images/north-star-project.png',
            'https://localhousellm.com/images/north-star-project-logo.png',
          ],
          description:
            'A long-term research programme on extracting, amplifying and developing the useful intelligence of AI models of every size, architecture and modality.',
          parentOrganization: { '@id': 'https://localhousellm.com/#organization' },
        }}
      />

      <section className="ns-hero">
        <SignalField className="ns-hero__field" />
        <ResearchMenu />
        <div className="ns-shell ns-hero__inner">
          <p className="ns-lockup">
            <NorthStarMark className="ns-lockup__mark" />
            <span className="ns-lockup__text">
              <span>The North Star Project</span>{' '}
              <span className="ns-lockup__since">
                Since <time dateTime={northStarStarted}>{formatNorthStarDate(northStarStarted)}</time>
              </span>
            </span>
          </p>
          <h1>
            <Words>Extract every bit of intelligence we can possibly get.</Words>
          </h1>
          <div className="ns-hero__foot">
            <p>
              North Star is LocalHouseLLM’s long-term research programme. We study how much more AI models can do than
              ordinary use reveals, and what it takes to bring it out.
            </p>
            <div className="ns-actions">
              <Link to="/north-star/opportunities" className="ns-btn">
                Join the research
              </Link>
              <a href="#now" className="ns-btn ns-btn--line">
                <span>See what we’re working on</span>
              </a>
            </div>
          </div>
        </div>
        <a href={`#${latest.id}`} className="ns-latest">
          <span className="ns-shell">
            <b>Latest</b>
            <time dateTime={latest.date}>{formatNorthStarDate(latest.date)}</time>
            <span>{latest.title}</span>
          </span>
        </a>
      </section>

      <section className="ns-section" id="question">
        <div className="ns-shell">
          <h2 className="ns-statement" data-reveal>
            <Words>Most models are judged on one attempt. We want to know what they do with a better one.</Words>
          </h2>
          <div className="ns-columns">
            <p>
              Load the weights, ask a question, grade the answer. That tells you something about a model. It doesn’t
              tell you what the same model could do with more time to reason, a memory, a way to check itself or better
              training.
            </p>
            <p>
              We aren’t researching how to make models bigger. We’re researching how to get more intelligence out of the
              models we have, and how to develop the intelligence they lack.
            </p>
          </div>

          <div className="ns-claims">
            <h3>When a model gets better, we say how</h3>
            <p className="ns-claims__intro">
              Give a model a calculator and the system gets better at arithmetic. The model doesn’t. So every result we
              publish is filed under one of four claims.
            </p>
            <ul>
              {claims.map((c) => (
                <li key={c.kind} data-reveal>
                  <ClaimFigure kind={c.kind} />
                  <h4>{c.name}</h4>
                  <p>{c.body}</p>
                  <p className="ns-quiet">{c.examples}</p>
                </li>
              ))}
            </ul>
            <p className="ns-key">
              <span>
                <i data-cell="on" /> Ability in use
              </span>
              <span>
                <i data-cell="idle" /> Left idle
              </span>
              <span>
                <i data-cell="new" /> What changed
              </span>
            </p>
          </div>
        </div>
      </section>

      <section className="ns-section" id="directions">
        <div className="ns-shell">
          <h2 data-reveal>
            <Words>Five directions of research</Words>
          </h2>
          <ul className="ns-directions">
            {directions.map((d) => (
              <li key={d.name} data-reveal>
                <h3>{d.name}</h3>
                <div>
                  <p className="ns-directions__lead">{d.lead}</p>
                  <p>{d.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ns-section" id="scope">
        <div className="ns-shell">
          <h2 data-reveal>
            <Words>Every kind of model</Words>
          </h2>
          <p className="ns-intro">
            We’re starting small because small models are what most people can run at home. That is a starting point, not
            a limit.
          </p>
          <ol className="ns-scale" data-reveal aria-label="Model sizes, by parameters">
            {sizes.map((s, i) => (
              <li key={s.range} style={at(i)} data-here={s.here || undefined}>
                <b>{s.range}</b>
                <span>{s.name}</span>
                {s.here && <em>We are here</em>}
              </li>
            ))}
          </ol>
          <dl className="ns-scope">
            <div>
              <dt>Architectures</dt>
              <dd>Dense and recurrent Transformers, mixture-of-experts, state-space, hybrid and diffusion models.</dd>
            </div>
            <div>
              <dt>Modalities</dt>
              <dd>Language, vision, audio, video, multimodal, action and robotics.</dd>
            </div>
            <div>
              <dt>Domains</dt>
              <dd>Mathematics, science, software, medicine, education, finance, logic, creative work, planning and more.</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="ns-section" id="now">
        <div className="ns-shell">
          <h2 className="ns-statement" data-reveal>
            <Words>No breakthrough to announce yet. Here is exactly where we are.</Words>
          </h2>
          <div className="ns-columns">
            <p>
              The research foundation is written and the test platform is running. Our first focus is the harness: the
              software around a model that manages how it reasons, remembers, uses tools and checks its work.
            </p>
            <p>
              We have not yet shown that an evolving harness makes a real model more capable. We’ll say so when the
              evidence does.
            </p>
          </div>

          <div className="ns-now">
            <div>
              <h3>Roadmap</h3>
              <ol className="ns-stages" start={0}>
                {northStarStages.map((s, i) => (
                  <li key={s.name} data-state={s.state} data-reveal>
                    <span className="ns-stages__n">{i}</span>
                    <div>
                      <h4>
                        {s.name}
                        {s.state !== 'Later' && <em>{s.state}</em>}
                      </h4>
                      <p>{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3>Test setup</h3>
              <dl className="ns-setup">
                {northStarSetup.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="ns-quiet ns-now__note">
                The project began on {formatNorthStarDate(northStarStarted)} with the first version of Anvira, which we made for
                this. Anvira is where we test ideas, and where the ones that work reach people. North Star is bigger than
                Anvira: a discovery that never fits the product still counts.
              </p>
            </div>
          </div>

          <div className="nr-more">
            <h3>Projects</h3>
            <p>
              {northStarExperiments.length} experiments are registered, and {finished || 'none'} {finished === 1 ? 'has' : 'have'} finished.{' '}
              <Link className="ns-link" to="/north-star/projects#experiments">
                See the experiment register
              </Link>
              .
            </p>
            <ul>
              {projects.map((p) => (
                <li key={p.id}>
                  <Link to={`/north-star/projects#${p.id}`}>
                    <b>{p.name}</b>
                    <span>{p.question}</span>
                    <Status live={p.status === 'Under way'}>{p.status}</Status>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {openResearch.length > 0 && (
            <div className="nr-more" id="open-research">
              <h3>Research you can join</h3>
              <ul>
                {openResearch.map((o) => (
                  <li key={o.slug}>
                    <Link to={opportunityPath(o)}>
                      <b>{o.title}</b>
                      <span>{o.summary}</span>
                      <Status live>{o.status}</Status>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <section className="ns-section" id="updates">
        <div className="ns-shell">
          <div className="ns-head">
            <h2 data-reveal>
              <Words>Updates</Words>
            </h2>
            <p>
              Progress, results and dead ends, posted as they happen. Follow along by{' '}
              <a className="ns-link" href="/north-star.xml">
                feed
              </a>{' '}
              or on{' '}
              <a className="ns-link" href={DISCORD} target="_blank" rel="noopener noreferrer">
                Discord
              </a>
              .
            </p>
          </div>
          <ol className="ns-updates">
            {northStarUpdates.slice(0, VISIBLE_UPDATES).map((u) => (
              <Update key={u.id} update={u} />
            ))}
          </ol>
          {earlier.length > 0 && (
            <details className="ns-earlier">
              <summary>Earlier updates ({earlier.length})</summary>
              <ol className="ns-updates">
                {earlier.map((u) => (
                  <Update key={u.id} update={u} />
                ))}
              </ol>
            </details>
          )}
        </div>
      </section>

      <section className="ns-section" id="rules">
        <div className="ns-shell">
          <h2 data-reveal>
            <Words>Ten rules we won’t break</Words>
          </h2>
          <p className="ns-intro">
            A technique isn’t a breakthrough because it sounds good or demos well. It has to beat a fair baseline, with
            proper controls, and someone else has to be able to repeat it.{' '}
            <Link className="ns-link" to="/north-star/integrity">
              Read our full research policies
            </Link>
            .
          </p>
          <ul className="ns-rules">
            {rules.map(([rule, why]) => (
              <li key={rule}>
                <b>{rule}</b> {why}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ns-section ns-help" id="help">
        <SignalField className="ns-help__field" />
        <div className="ns-shell">
          <h2 className="ns-statement" data-reveal>
            <Words>You can help with this.</Words>
          </h2>
          <p className="ns-intro">
            You don’t need a lab. A good question, a hard task or a spare graphics card all move the work forward.
          </p>
          <ul className="ns-ways">
            {ways.map((w) => (
              <li key={w.name}>
                <h3>{w.name}</h3>
                <p>{w.body}</p>
                {w.to ? (
                  <Link className="ns-link" to={w.to}>
                    {w.cta}
                  </Link>
                ) : (
                  <a className="ns-link" href={w.href}>
                    {w.cta}
                  </a>
                )}
              </li>
            ))}
          </ul>

          <p className="ns-quiet ns-help__mail">
            Tasks go by email to{' '}
            <a className="ns-link" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            . Writing for a university or lab? See{' '}
            <Link className="ns-link" to="/north-star/partners">
              partnerships
            </Link>
            .
          </p>

          <div className="ns-problems">
            <div>
              <h3>Problems we’d love help with</h3>
              <p>
                <Link className="ns-link" to="/north-star/apply?area=research">
                  Apply to work on one
                </Link>
              </p>
            </div>
            <ul>
              {problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>

          <div className="ns-actions">
            <Link to="/north-star/contribute" className="ns-btn">
              See every way to contribute
            </Link>
            <a href={DISCORD} target="_blank" rel="noopener noreferrer" className="ns-btn ns-btn--line">
              <span>Join us on Discord</span>
            </a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="ns-btn ns-btn--line">
              <span>Find us on GitHub</span>
            </a>
          </div>
        </div>
      </section>

      <section className="ns-section ns-close" id="success">
        <div className="ns-shell">
          <h2 data-reveal>
            <Words>What success would mean</Words>
          </h2>
          <ol className="ns-success" data-reveal>
            {success.map(([name, body], i) => (
              <li key={name} style={at(i)}>
                <h3>{name}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
          <div className="ns-signoff" data-reveal>
            {/* a real picture, not a drawing, so image search can find the logo on this page */}
            <img
              src="/images/north-star-project-logo.png"
              alt="The North Star Project logo by LocalHouseLLM"
              width="1200"
              height="1200"
              loading="lazy"
              className="ns-signoff__mark"
            />
            <p>
              We don’t know which methods will win, or how far this goes.
              <br />
              That’s why it’s worth doing.
            </p>
          </div>
        </div>
      </section>
    </CleanLayout>
  );
};

export default NorthStar;
