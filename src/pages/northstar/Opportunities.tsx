import { Link } from 'react-router-dom';
import ResearchPage from '@/components/northstar/ResearchPage';
import { NextStep, OpportunityEntry, ParticipationSteps } from '@/components/northstar/ResearchParts';
import Words from '@/components/northstar/Words';
import { opportunities, type OpportunityStatus } from '@/data/northStarResearch';

const EMPTY: Record<OpportunityStatus, string> = {
  Open: 'Nothing is open right now. You can still apply to help North Star in general.',
  Upcoming: 'Nothing else has been announced yet.',
  Closed: 'None have closed yet.',
};

const Opportunities = () => {
  const by = (status: OpportunityStatus) => opportunities.filter((o) => o.status === status);
  const quiet = (['Upcoming', 'Closed'] as const).filter((s) => by(s).length === 0);

  return (
    <ResearchPage
      path="/north-star/opportunities"
      title="Research Opportunities: The North Star Project"
      description="Open AI research you can join from anywhere. See what each North Star programme asks, what you would contribute, what you would deliver and how work is reviewed."
      crumb="Opportunities"
      heading="Research you can join."
      intro="North Star is open to people outside LocalHouseLLM. Each programme below says what it is trying to find out, what you would do and how your work will be reviewed."
      field="signal"
    >
      {(['Open', 'Upcoming', 'Closed'] as const).map((status) => {
        const list = by(status);
        if (!list.length && status !== 'Open') return null;
        return (
          <section key={status} className="ns-section" id={status.toLowerCase()}>
            <div className="ns-shell">
              <h2 data-reveal>
                <Words>{status === 'Open' ? 'Open now' : status}</Words>
              </h2>
              {list.length ? (
                <ul className="nr-entries">
                  {list.map((o) => (
                    <OpportunityEntry key={o.slug} opportunity={o} />
                  ))}
                </ul>
              ) : (
                <p className="ns-intro">{EMPTY[status]}</p>
              )}
              {status === 'Open' && quiet.length > 0 && (
                <div className="nr-quiet">
                  {quiet.map((s) => (
                    <p key={s}>
                      <b>{s}</b> {EMPTY[s]}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      })}

      <section className="ns-section" id="how">
        <div className="ns-shell nr-split">
          <div>
            <h2 data-reveal>
              <Words>How taking part works</Words>
            </h2>
            <p className="ns-intro">
              These are collaborative research programmes, not jobs. You don’t need a degree, a lab or a publication to
              apply.
            </p>
          </div>
          <ParticipationSteps />
        </div>
      </section>

      <NextStep
        title="Nothing here that fits you?"
        actions={
          <>
            <Link to="/north-star/contribute" className="ns-btn">
              See other ways to help
            </Link>
            <Link to="/north-star/submit" className="ns-btn ns-btn--line">
              <span>Send finished research</span>
            </Link>
          </>
        }
      >
        You can also suggest a question of your own, or send work you have already done.
      </NextStep>
    </ResearchPage>
  );
};

export default Opportunities;
