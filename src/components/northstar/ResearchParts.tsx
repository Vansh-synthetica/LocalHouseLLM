import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  opportunityPath,
  participationSteps,
  type Opportunity,
  type ResearchProject,
} from '@/data/northStarResearch';

/** A small square and a word: lit while something is live, hollow when it isn't. */
export const Status = ({ children, live }: { children: string; live: boolean }) => (
  <span className="nr-status" data-live={live || undefined}>
    {children}
  </span>
);

/** Label and value rows, set like the test setup on the North Star page. */
export const Facts = ({ rows }: { rows: [label: string, value: ReactNode][] }) => (
  <dl className="nr-facts">
    {rows.map(([label, value]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

export const applyPath = (o?: Pick<Opportunity, 'slug'>) => `/north-star/apply${o ? `?opportunity=${o.slug}` : ''}`;

/** One row of the opportunities directory. */
export const OpportunityEntry = ({ opportunity: o }: { opportunity: Opportunity }) => (
  <li className="nr-entry">
    <div className="nr-entry__lead">
      <Status live={o.status === 'Open'}>{o.status}</Status>
      <h3>
        <Link to={opportunityPath(o)}>{o.title}</Link>
      </h3>
      <p>{o.summary}</p>
      <div className="ns-actions">
        <Link to={opportunityPath(o)} className="ns-btn">
          Read the full brief
        </Link>
        {o.status === 'Open' && (
          <Link to={applyPath(o)} className="ns-btn ns-btn--line">
            <span>Apply</span>
          </Link>
        )}
      </div>
    </div>
    <Facts
      rows={[
        ['Category', o.category],
        ['Experience', o.facts.experience],
        ['Skills', o.facts.skills],
        ['You contribute', o.facts.contribution],
        ['You need', o.facts.prerequisites],
        ['You deliver', o.facts.deliverables],
        ['Review', o.facts.review],
      ]}
    />
  </li>
);

/** One research project, with the gaps stated instead of hidden. */
export const ProjectEntry = ({ project: p }: { project: ResearchProject }) => (
  <li className="nr-entry" id={p.id}>
    <div className="nr-entry__lead">
      <Status live={p.status === 'Under way'}>{p.status}</Status>
      <h3>{p.name}</h3>
      <p className="nr-entry__question">{p.question}</p>
      <p>{p.description}</p>
    </div>
    <Facts
      rows={[
        ['Method', p.methodology],
        ['Running now', p.activeExperiments.length ? p.activeExperiments.join('; ') : 'Nothing yet'],
        ['Findings', p.findings.length ? p.findings.join(' ') : 'None yet, positive or negative'],
        ['Limitations', p.limitations],
        ['Contributors', p.contributors.join(', ')],
        [
          'Related',
          p.related.map((r) => (
            <Link key={r.to} className="ns-link" to={r.to}>
              {r.label}
            </Link>
          )),
        ],
      ]}
    />
  </li>
);

export const ParticipationSteps = () => (
  <ol className="ns-stages nr-steps">
    {participationSteps.map((s, i) => (
      <li key={s.name} data-reveal>
        <span className="ns-stages__n" aria-hidden="true">
          {i + 1}
        </span>
        <div>
          <h4>{s.name}</h4>
          <p>{s.body}</p>
        </div>
      </li>
    ))}
  </ol>
);

/** Name on the left, explanation on the right, hairlines between. */
export const Rows = ({ items }: { items: { name: ReactNode; body: ReactNode; id?: string }[] }) => (
  <dl className="nr-rows">
    {items.map((item, i) => (
      <div key={i} id={item.id}>
        <dt>{item.name}</dt>
        <dd>{item.body}</dd>
      </div>
    ))}
  </dl>
);

/** The last thing on a page: one question and where to go next. */
export const NextStep = ({ title, children, actions }: { title: string; children?: ReactNode; actions: ReactNode }) => (
  <section className="ns-section nr-next">
    <div className="ns-shell">
      <h2>{title}</h2>
      {children && <p className="ns-intro">{children}</p>}
      <div className="ns-actions">{actions}</div>
    </div>
  </section>
);
