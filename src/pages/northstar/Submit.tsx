import { Link } from 'react-router-dom';
import ResearchForm from '@/components/northstar/ResearchForm';
import ResearchPage from '@/components/northstar/ResearchPage';
import { submissionForm } from '@/data/northStarForms';

const Submit = () => (
  <ResearchPage
    path="/north-star/submit"
    title="Submit Research to the North Star Project"
    description="Send finished work to North Star: an assignment, an independent replication, a correction or your own research. Share links, and say how others can repeat it."
    crumb="Submit research"
    parent={{ name: 'Contribute', path: '/north-star/contribute' }}
    heading="Send us your research."
    intro={
      <>
        Use this for an agreed assignment, or for a replication, correction or finding of your own. You don’t need an
        assignment to challenge our results. New here?{' '}
        <Link className="ns-link" to="/north-star/apply">
          Apply first
        </Link>
        .
      </>
    }
  >
    <div className="ns-shell">
      <ResearchForm
        form={submissionForm}
        success={
          <p>
            It will be checked against our{' '}
            <Link className="ns-link" to="/north-star/integrity#review">
              review criteria
            </Link>
            . We will email you if we need anything to repeat the work, and again when there is a decision.
          </p>
        }
      />
    </div>
  </ResearchPage>
);

export default Submit;
