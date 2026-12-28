import { Link } from 'react-router-dom';
import ResearchPage from '@/components/northstar/ResearchPage';
import { NextStep } from '@/components/northstar/ResearchParts';
import Words from '@/components/northstar/Words';
import { contributionAreas } from '@/data/northStarResearch';

const Contribute = () => (
  <ResearchPage
    path="/north-star/contribute"
    title="Contribute to North Star AI Research"
    description="Ten ways to contribute to North Star, from running experiments to reviewing literature. You don't need to be a machine learning expert to do work that counts."
    crumb="Contribute"
    heading="Bring what you already know."
    intro="You don’t need to be a machine learning expert. A biologist can write a test question none of us would think of. A statistician can show us that a result means nothing. Both move the research forward."
    actions={
      <>
        <Link to="/north-star/apply" className="ns-btn">
          Apply to contribute
        </Link>
        <Link to="/north-star/opportunities" className="ns-btn ns-btn--line">
          <span>See open research</span>
        </Link>
      </>
    }
    field="gather"
  >
    <section className="ns-section" id="areas">
      <div className="ns-shell">
        <h2 data-reveal>
          <Words>Ten ways in</Words>
        </h2>
        <p className="ns-intro">Choose one to start an application with it already selected.</p>
        <ul className="nr-areas">
          {contributionAreas.map((a) => (
            <li key={a.id}>
              <Link to={`/north-star/apply?area=${a.id}`}>
                <h3>{a.name}</h3>
                <p>{a.body}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <section className="ns-section" id="without-applying">
      <div className="ns-shell nr-split">
        <h2 data-reveal>
          <Words>You don’t always have to apply</Words>
        </h2>
        <div className="nr-prose">
          <p>
            A single benchmark task only takes an email.{' '}
            <Link className="ns-link" to="/north-star#help">
              Send one from the North Star page
            </Link>
            .
          </p>
          <p>
            If you have already repeated one of our experiments, or found a mistake in it,{' '}
            <Link className="ns-link" to="/north-star/submit">
              send us the work
            </Link>
            . We want it most when it disagrees with us.
          </p>
          <p>
            If you are writing for a university, lab or society, the{' '}
            <Link className="ns-link" to="/north-star/partners">
              partnerships page
            </Link>{' '}
            has its own enquiry form.
          </p>
        </div>
      </div>
    </section>

    <NextStep
      title="Tell us what you would like to work on."
      actions={
        <Link to="/north-star/apply" className="ns-btn">
          Apply to contribute
        </Link>
      }
    />
  </ResearchPage>
);

export default Contribute;
