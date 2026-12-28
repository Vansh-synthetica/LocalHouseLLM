/**
 * Everything on /north-star that changes as the research moves: updates, stages,
 * experiments and the current setup. Page copy lives in src/pages/NorthStar.tsx.
 *
 * TO POST AN UPDATE: add an object to the top of `updates` below and publish the site.
 * It appears on the page, in the hero's "Latest" line and in the /north-star.xml feed.
 */

/** The day the first version of Anvira was made. Anvira was built for North Star, so the project counts from here. */
export const northStarStarted = '2026-02-11';

export type NorthStarUpdateKind = 'Progress' | 'Result' | 'Negative result' | 'Call for help';

export interface NorthStarUpdate {
  /** Used in the link to this update (/north-star#<id>). Never change it after publishing. */
  id: string;
  /** YYYY-MM-DD */
  date: string;
  kind: NorthStarUpdateKind;
  title: string;
  /** One string per paragraph. */
  body: string[];
  link?: { label: string; to: string };
}

const updates: NorthStarUpdate[] = [
  {
    id: 'research-is-open',
    date: '2026-12-29',
    kind: 'Call for help',
    title: 'You can now join North Star research',
    body: [
      'Our first open programme is Small Model Evaluation Research. It asks what small models can really do, and how much of a better score comes from everything around them.',
      'Anyone can apply, from anywhere. There are also new pages for our projects, our research policies and the other ways to contribute.',
    ],
    link: { label: 'Read about the programme', to: '/north-star/opportunities/small-model-evaluation' },
  },
  {
    id: 'going-public',
    date: '2026-12-28',
    kind: 'Progress',
    title: 'North Star is now public',
    body: [
      'This page is the home of the project. Progress, results and failed experiments will all be posted here, as they happen.',
      'We are between Stage 0 and Stage 1. The groundwork is written, and the first controlled experiments on a model with fixed weights come next.',
    ],
  },
  {
    id: 'research-foundation',
    date: '2026-12-28',
    kind: 'Progress',
    title: 'The research foundation is written',
    body: [
      'We now have a research charter, a review of the existing literature, a set of hypotheses, a benchmark specification, an experiment register, a failure analysis, a prior-art analysis and a roadmap.',
      'The first version of the benchmark has 52 tasks, all written by us. A sealed set is held back and has not been opened.',
    ],
  },
  {
    id: 'the-baseline-to-beat',
    date: '2026-12-28',
    kind: 'Progress',
    title: 'The literature gave us a harder baseline',
    body: [
      'Published work suggests that simply asking a model the same question several times can beat an elaborate, self-improving setup when both get the same compute budget.',
      'So that is what we will test against. If our methods can’t beat plain repetition at equal cost, we will say so here.',
    ],
  },
  {
    id: 'where-it-began',
    date: northStarStarted,
    kind: 'Progress',
    title: 'North Star begins with Anvira',
    body: [
      'We made the first version of Anvira, a test build with several models working together. It was made for this project: a place to try ideas on a real PC.',
    ],
  },
];

/** Newest first; entries with the same date keep the order they are written in. */
export const northStarUpdates = [...updates].sort((a, b) => b.date.localeCompare(a.date));

export type StageState = 'Underway' | 'Current priority' | 'Later' | 'Done';

export const northStarStages: { name: string; body: string; state: StageState }[] = [
  {
    name: 'Research foundation',
    body: 'Prior art, hypotheses, benchmark specification and experimental standards.',
    state: 'Underway',
  },
  {
    name: 'Frozen-model extraction',
    body: 'Keep the weights fixed. Measure what better inference, memory, verification and use of compute can add.',
    state: 'Current priority',
  },
  {
    name: 'Broad model evaluation',
    body: 'Move past the first model to dense 3B models, then to other sizes and architectures.',
    state: 'Later',
  },
  {
    name: 'Persistent intelligence',
    body: 'Memory, accumulated skills, continual adaptation and knowledge transfer.',
    state: 'Later',
  },
  {
    name: 'Neural-model improvement',
    body: 'Turn verified experience into better weights through training, distillation and reinforcement learning.',
    state: 'Later',
  },
  {
    name: 'Architectural discovery',
    body: 'New neural architectures, adaptive computation and intelligence spread across models.',
    state: 'Later',
  },
  {
    name: 'A general framework',
    body: 'Bring what survived testing into one framework that works for any model and any modality.',
    state: 'Later',
  },
];

export type ExperimentState = 'Pending' | 'Running' | 'Done';

export const northStarExperiments: { name: string; question: string; state: ExperimentState }[] = [
  { name: 'Harness against bare model', question: 'Does our engineered harness beat the same model on its own?', state: 'Pending' },
  { name: 'Evolution against repetition', question: 'Does an evolving harness beat simply trying again, at equal compute?', state: 'Pending' },
  { name: 'Progressive verification', question: 'Can we check less and still be right as often?', state: 'Pending' },
  { name: 'Experience accumulation', question: 'Do learned skills keep helping on tasks the model hasn’t seen?', state: 'Pending' },
  { name: 'Model self-evolution', question: 'Can a model tune its own setup without help from a stronger one?', state: 'Pending' },
  { name: 'Cross-model transfer', question: 'Does a method found on one model work on another?', state: 'Pending' },
  { name: 'Energy measurement', question: 'What does each gain cost in energy?', state: 'Pending' },
  { name: 'Harness and weights together', question: 'Is improving both better than improving either one?', state: 'Pending' },
];

export const northStarSetup: { label: string; value: string }[] = [
  { label: 'Test model', value: 'Qwen3-4B' },
  { label: 'Quantization', value: 'Q4_K_M' },
  { label: 'Context', value: '8,192 tokens' },
  { label: 'GPU', value: 'RTX 3050, 4 GB' },
  { label: 'Platform', value: 'Anvira on Windows' },
  { label: 'Benchmark', value: '52 tasks, sealed set unopened' },
  { label: 'Next model', value: 'Llama 3.2 3B' },
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** 2026-12-28 → 28 December 2026. Same output on the server and in the browser. */
export const formatNorthStarDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
