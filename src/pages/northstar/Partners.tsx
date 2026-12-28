import ResearchForm from '@/components/northstar/ResearchForm';
import ResearchPage from '@/components/northstar/ResearchPage';
import { Rows } from '@/components/northstar/ResearchParts';
import Words from '@/components/northstar/Words';
import { enquiryForm } from '@/data/northStarForms';
import { collaborations, partnerKinds, partners } from '@/data/northStarResearch';

const Partners = () => (
  <ResearchPage
    path="/north-star/partners"
    title="Academic Partnerships: The North Star Project"
    description="How universities, labs, faculty and student groups can work with North Star on experiments, benchmarks, student projects and publications. Send an enquiry."
    crumb="Partnerships"
    heading="Bring your institution into the research."
    intro="We want North Star tested by people with their own methods, students and equipment, and with no reason to agree with us."
    actions={
      <a href="#enquiry" className="ns-btn">
        Send an enquiry
      </a>
    }
    field="strands"
  >
    <section className="ns-section" id="collaborations">
      <div className="ns-shell">
        <h2 data-reveal>
          <Words>What we could do together</Words>
        </h2>
        <p className="ns-intro">These are proposals, open to discussion. None of them describes an existing agreement.</p>
        <Rows items={collaborations} />
      </div>
    </section>

    <section className="ns-section" id="who">
      <div className="ns-shell nr-split">
        <h2 data-reveal>
          <Words>Who we hope to hear from</Words>
        </h2>
        <ul className="nr-lines nr-lines--ruled nr-lines--two">
          {partnerKinds.map((k) => (
            <li key={k}>{k}</li>
          ))}
        </ul>
      </div>
    </section>

    <section className="ns-section" id="current">
      <div className="ns-shell nr-split">
        <h2 data-reveal>
          <Words>Current partners</Words>
        </h2>
        {partners.length ? (
          <Rows
            items={partners.map((p) => ({
              name: (
                <a className="ns-link" href={p.href} target="_blank" rel="noopener noreferrer">
                  {p.name}
                </a>
              ),
              body: p.about,
            }))}
          />
        ) : (
          <div className="nr-prose">
            <p>
              We have no formal institutional partners yet. An institution is named here only after there is a written
              agreement and it has given permission.
            </p>
          </div>
        )}
      </div>
    </section>

    <section className="ns-section" id="enquiry">
      <div className="ns-shell">
        <h2 data-reveal>
          <Words>Send an enquiry</Words>
        </h2>
        <ResearchForm
          form={enquiryForm}
          success={<p>Someone from LocalHouseLLM will read it and reply to the email address you gave.</p>}
        />
      </div>
    </section>
  </ResearchPage>
);

export default Partners;
