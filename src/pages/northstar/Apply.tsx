import { Link } from 'react-router-dom';
import ResearchForm from '@/components/northstar/ResearchForm';
import ResearchPage from '@/components/northstar/ResearchPage';
import { applicationForm } from '@/data/northStarForms';
import { contributionAreas, opportunities } from '@/data/northStarResearch';

/** Fills in what the link already said (?opportunity=, ?area=) and the visitor's own time zone. */
const prefill = () => {
  const query = new URLSearchParams(window.location.search);
  const area = contributionAreas.find((a) => a.id === query.get('area'));
  const opportunity = opportunities.find((o) => o.slug === query.get('opportunity') && o.status === 'Open');
  return {
    opportunity: opportunity?.title ?? (area ? 'North Star in general' : ''),
    areas: area ? [area.name] : [],
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? '',
  };
};

const Apply = () => (
  <ResearchPage
    path="/north-star/apply"
    title="Apply to Take Part in North Star Research"
    description="Apply to contribute to North Star, LocalHouseLLM's AI research programme. Open to anyone, anywhere. No degree, GitHub profile or publications needed."
    crumb="Apply"
    parent={{ name: 'Contribute', path: '/north-star/contribute' }}
    heading="Apply to take part."
    intro="Short, honest answers are best. We read them to find research that suits you, not to test you."
  >
    <div className="ns-shell">
      <ResearchForm
        form={applicationForm}
        prefill={prefill}
        success={
          <>
            <p>
              A person will read it. If there is a task that fits, we will email you to agree on what you would do and
              deliver. If there isn’t one yet, that says nothing about your ability.
            </p>
            <p>
              Until then, you can read{' '}
              <Link className="ns-link" to="/north-star/integrity">
                how we expect research to be done
              </Link>{' '}
              or see{' '}
              <Link className="ns-link" to="/north-star/projects">
                what we are working on
              </Link>
              .
            </p>
          </>
        }
      />
    </div>
  </ResearchPage>
);

export default Apply;
