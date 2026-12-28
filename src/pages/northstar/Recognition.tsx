import { Link } from 'react-router-dom';
import ResearchPage from '@/components/northstar/ResearchPage';
import { NextStep, Rows } from '@/components/northstar/ResearchParts';
import Words from '@/components/northstar/Words';
import { fellowshipOpen, recognition } from '@/data/northStarRecognition';
import { NORTH_STAR_EMAIL } from '@/data/northStarResearch';

const COMPARISON: [question: string, participation: string, verified: string][] = [
  ['What it shows', 'You completed an agreed assignment', 'Your work was reviewed and accepted'],
  ['What it takes', 'Every agreed deliverable, handed in', 'Substantial work that meets the review criteria'],
  ['Reviewed for quality', 'No', 'Yes'],
  ['Can a negative result earn it?', 'Yes', 'Yes'],
];

/** Not on the site for now: see src/data/northStarRecognition.ts. */
const Recognition = () => (
  <ResearchPage
    path="/north-star/recognition"
    title="Recognition for Research Contributors: North Star"
    description="How LocalHouseLLM recognises North Star contributors: participation and verified contribution certificates, credit, fellowships and authorship, and who qualifies."
    crumb="Recognition"
    heading="Credit follows the work."
    intro="Signing up or joining our Discord earns nothing on its own. Completed, documented work does, and each kind of recognition says exactly what you did."
  >
    <section className="ns-section" id="kinds">
      <div className="ns-shell">
        <h2 data-reveal>
          <Words>Five kinds of recognition</Words>
        </h2>
        <Rows
          items={recognition.map((r) => ({
            id: r.id,
            name: r.name,
            body: (
              <>
                <p className="nr-rows__lead">{r.who}</p>
                <p>{r.detail}</p>
                {r.id === 'fellowship' && !fellowshipOpen && <p className="nr-hint">No fellowship round is open at the moment.</p>}
              </>
            ),
          }))}
        />
      </div>
    </section>

    <section className="ns-section" id="difference">
      <div className="ns-shell">
        <h2 data-reveal>
          <Words>Taking part and being verified are different things</Words>
        </h2>
        <table className="nr-compare">
          <thead>
            <tr>
              <td />
              <th scope="col">Participation Certificate</th>
              <th scope="col">Verified Research Contribution</th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map(([q, a, b]) => (
              <tr key={q}>
                <th scope="row">{q}</th>
                <td data-label="Participation">{a}</td>
                <td data-label="Verified">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>

    <section className="ns-section" id="certificates">
      <div className="ns-shell nr-split">
        <h2 data-reveal>
          <Words>What a certificate is worth</Words>
        </h2>
        <div className="nr-prose">
          <p>
            Certificates are issued by LocalHouseLLM alone. They are not a university qualification, they carry no academic
            credit and no other institution stands behind them. If that ever changes for a programme, it will be because of a
            signed agreement, and the certificate will name the institution.
          </p>
          <p>A person decides each one after looking at the work. None are issued automatically.</p>
          <h3 id="verify">Checking a certificate</h3>
          <p>
            There is no online lookup yet. To find out whether a certificate is real, send a copy to{' '}
            <a className="ns-link" href={`mailto:${NORTH_STAR_EMAIL}?subject=${encodeURIComponent('North Star: check a certificate')}`}>
              {NORTH_STAR_EMAIL}
            </a>{' '}
            and we will tell you whether we issued it.
          </p>
        </div>
      </div>
    </section>

    <NextStep
      title="Do work worth crediting."
      actions={
        <>
          <Link to="/north-star/opportunities" className="ns-btn">
            See open research
          </Link>
          <Link to="/north-star/integrity#authorship" className="ns-btn ns-btn--line">
            <span>Read the authorship policy</span>
          </Link>
        </>
      }
    />
  </ResearchPage>
);

export default Recognition;
