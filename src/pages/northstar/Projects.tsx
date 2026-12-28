import { Link } from 'react-router-dom';
import ResearchPage from '@/components/northstar/ResearchPage';
import { NextStep, ProjectEntry } from '@/components/northstar/ResearchParts';
import Words from '@/components/northstar/Words';
import { northStarExperiments } from '@/data/northStar';
import { opportunities, opportunityPath, projects } from '@/data/northStarResearch';

const Projects = () => {
  const running = northStarExperiments.filter((e) => e.state === 'Running').length;
  const done = northStarExperiments.filter((e) => e.state === 'Done').length;
  const open = opportunities.filter((o) => o.status === 'Open');

  return (
    <ResearchPage
      path="/north-star/projects"
      title="Research Projects: The North Star Project"
      description="The public directory of North Star research projects: the question each one asks, its method, what is running, what has been found and where it falls short."
      crumb="Projects"
      heading="Projects, and where each one stands."
      intro="A project is listed here only once it exists. If nothing is running or nothing has been found, its entry says so."
      field="tracks"
    >
      <section className="ns-section" id="directory">
        <div className="ns-shell">
          <h2 data-reveal>
            <Words>Current projects</Words>
          </h2>
          {projects.length ? (
            <ul className="nr-entries">
              {projects.map((p) => (
                <ProjectEntry key={p.id} project={p} />
              ))}
            </ul>
          ) : (
            <p className="ns-intro">No projects have been published yet.</p>
          )}
        </div>
      </section>

      <section className="ns-section" id="experiments">
        <div className="ns-shell">
          <h2 data-reveal>
            <Words>Experiment register</Words>
          </h2>
          <p className="ns-intro">
            Experiments are listed before they run, so the ones that fail can’t quietly disappear. So far{' '}
            {northStarExperiments.length} are registered, {running || 'none'} running and {done || 'none'} finished.
          </p>
          <table className="ns-experiments">
            <thead>
              <tr>
                <th scope="col">Experiment</th>
                <th scope="col">What it will tell us</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {northStarExperiments.map((e) => (
                <tr key={e.name} data-state={e.state}>
                  <th scope="row">{e.name}</th>
                  <td>{e.question}</td>
                  <td>{e.state}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <NextStep
        title="Help start the next one."
        actions={
          <>
            {open[0] && (
              <Link to={opportunityPath(open[0])} className="ns-btn">
                {open[0].title}
              </Link>
            )}
            <Link to="/north-star#updates" className="ns-btn ns-btn--line">
              <span>Follow the updates</span>
            </Link>
          </>
        }
      >
        Research that comes out of an open opportunity will be listed here once it begins.
      </NextStep>
    </ResearchPage>
  );
};

export default Projects;
