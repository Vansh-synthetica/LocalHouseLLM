import { Link, useParams } from 'react-router-dom';
import ResearchPage from '@/components/northstar/ResearchPage';
import {
  applyPath,
  Facts,
  NextStep,
  ParticipationSteps,
  Rows,
  Status,
} from '@/components/northstar/ResearchParts';
import { formatNorthStarDate } from '@/data/northStar';
import { opportunities, opportunityPath, reviewCriteria } from '@/data/northStarResearch';
import NotFound from '@/pages/NotFound';

const CONTENTS = [
  ['overview', 'Overview'],
  ['question', 'Research question'],
  ['areas', 'Research areas'],
  ['who', 'Who can apply'],
  ['prerequisites', 'What you need'],
  ['work', 'What you will do'],
  ['deliverables', 'What you deliver'],
  ['review', 'How work is reviewed'],
  ['process', 'How it works'],
] as const;

const Opportunity = () => {
  const { slug } = useParams();
  const o = opportunities.find((x) => x.slug === slug);
  if (!o) return <NotFound />;
  const open = o.status === 'Open';

  return (
    <ResearchPage
      path={opportunityPath(o)}
      title={`${o.title}: North Star`}
      description={o.searchDescription}
      crumb={o.title}
      parent={{ name: 'Opportunities', path: '/north-star/opportunities' }}
      heading={o.title}
      intro={o.summary}
      field="orbit"
    >
      <div className="ns-shell nr-doc">
        <aside className="nr-doc__side" aria-label="About this opportunity">
          <div className="nr-doc__sheet">
            <Facts
              rows={[
                ['Status', <Status key="s" live={open}>{o.status}</Status>],
                ['Category', o.category],
                ['Experience', o.facts.experience],
                ['Last updated', formatNorthStarDate(o.updated)],
              ]}
            />
            {open && (
              <Link to={applyPath(o)} className="ns-btn">
                Apply to take part
              </Link>
            )}
            <nav aria-label="On this page">
              <ul>
                {CONTENTS.map(([id, label]) => (
                  <li key={id}>
                    <a href={`#${id}`}>{label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>

        <div className="nr-doc__body">
          <section id="overview">
            <h2>Overview</h2>
            {o.overview.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className="nr-note">
              This is a collaborative research opportunity, not a job vacancy. It is one programme within North Star, which
              studies models of every size.
            </p>
          </section>

          <section id="question">
            <h2>Research question</h2>
            <p className="nr-question">{o.question}</p>
          </section>

          <section id="areas">
            <h2>Research areas</h2>
            <Rows
              items={o.areas.map((a) => ({
                name: a.group,
                body: (
                  <ul className="nr-lines">
                    {a.items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                ),
              }))}
            />
          </section>

          <section id="who">
            <h2>Who can apply</h2>
            <p>{o.whoCanApply}</p>
          </section>

          <section id="prerequisites">
            <h2>What you need</h2>
            <Rows
              items={[
                {
                  name: 'To take part',
                  body: (
                    <ul className="nr-lines">
                      {o.basics.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  ),
                },
                { name: 'For some assignments', body: `${o.advanced.join(', ')}.` },
              ]}
            />
            <p className="nr-note">{o.noExpertsNote}</p>
          </section>

          <section id="work">
            <h2>What you will do</h2>
            <p>This depends on your assignment. Contributors may:</p>
            <ul className="nr-lines nr-lines--ruled">
              {o.activities.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </section>

          <section id="deliverables">
            <h2>What you deliver</h2>
            <p>Every assignment names its own deliverables before you start. They can include:</p>
            <ul className="nr-lines nr-lines--ruled nr-lines--two">
              {o.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </section>

          <section id="review">
            <h2>How work is reviewed</h2>
            <p>
              We ask the same seven questions of every contribution. A result that goes against our hypothesis is judged in
              exactly the same way as one that supports it.
            </p>
            <Rows items={reviewCriteria} />
          </section>

          <section id="process">
            <h2>How it works</h2>
            <ParticipationSteps />
          </section>
        </div>
      </div>

      <NextStep
        title={open ? 'Take part in this research.' : `This opportunity is ${o.status.toLowerCase()}.`}
        actions={
          <>
            {open && (
              <Link to={applyPath(o)} className="ns-btn">
                Apply to take part
              </Link>
            )}
            <Link to="/north-star/integrity" className="ns-btn ns-btn--line">
              <span>Read our research policies</span>
            </Link>
          </>
        }
      >
        {open
          ? 'The application asks about your background, your interests and the time you have. You can apply without a GitHub profile or any publications.'
          : 'Applications are not being taken for it. Other research may be open.'}
      </NextStep>
    </ResearchPage>
  );
};

export default Opportunity;
