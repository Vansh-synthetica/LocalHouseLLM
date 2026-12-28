/**
 * The content behind the North Star research pages (/north-star/opportunities, /projects,
 * /contribute, /partners). Pages only lay this out.
 *
 * TO PUBLISH AN OPPORTUNITY: add an object to `opportunities`. It gets its own page at
 * /north-star/opportunities/<slug>, a place in the directory, the sitemap and the application form.
 * TO PUBLISH A PROJECT: add an object to `projects`, and only once it really exists.
 * Never list a deadline, result, partner or resource that isn't real.
 */

export const NORTH_STAR_EMAIL = 'contact@localhousellm.com';

/** The menu on every North Star page, the main one included. */
export const researchNav = [
  { to: '/north-star', label: 'North Star' },
  { to: '/north-star/opportunities', label: 'Opportunities' },
  { to: '/north-star/projects', label: 'Projects' },
  { to: '/north-star/contribute', label: 'Contribute' },
  { to: '/north-star/partners', label: 'Partnerships' },
  { to: '/north-star/integrity', label: 'Integrity' },
];

/* ---------- how participation works ---------- */

export const participationSteps: { name: string; body: string }[] = [
  { name: 'Explore', body: 'Read the opportunity and see which part of it suits you.' },
  { name: 'Apply', body: 'Tell us who you are, what you know and what you would like to work on.' },
  { name: 'Get a task', body: 'We review your application. If there is a fit, we agree on a research task and what you will deliver.' },
  { name: 'Do the research', body: 'Work through the task and write down what you did, including what went wrong.' },
  { name: 'Submit it', body: 'Send your deliverables with enough detail for someone else to repeat them.' },
  { name: 'Go through review', body: 'The work is checked against the published criteria. You may be asked for changes.' },
];

export const reviewCriteria: { name: string; body: string }[] = [
  { name: 'Method', body: 'Is the method correct for the question?' },
  { name: 'Reproducibility', body: 'Could someone else repeat it and get the same result?' },
  { name: 'Evidence', body: 'Is the evidence good enough, and is all of it there?' },
  { name: 'Analysis', body: 'Do the conclusions follow from the data?' },
  { name: 'Fair comparison', body: 'Were baselines and comparison conditions treated properly?' },
  { name: 'Documentation', body: 'Is it clear what was done, with what, and in what order?' },
  { name: 'Honesty', body: 'Are limitations and negative results reported?' },
];

/* ---------- opportunities ---------- */

export type OpportunityStatus = 'Open' | 'Upcoming' | 'Closed';

export interface Opportunity {
  /** Used in the page's address and in applications. Never change it after publishing. */
  slug: string;
  title: string;
  status: OpportunityStatus;
  /** YYYY-MM-DD, the day it was published or last changed. */
  updated: string;
  category: string;
  summary: string;
  /** For search results, under 170 characters. */
  searchDescription: string;
  /** Short answers, for the directory and the fact sheet. */
  facts: {
    experience: string;
    skills: string;
    contribution: string;
    prerequisites: string;
    deliverables: string;
    review: string;
  };
  /** One string per paragraph. */
  overview: string[];
  question: string;
  areas: { group: string; items: string[] }[];
  basics: string[];
  /** Skills that only some assignments need. */
  advanced: string[];
  noExpertsNote: string;
  activities: string[];
  deliverables: string[];
  whoCanApply: string;
}

export const opportunities: Opportunity[] = [
  {
    slug: 'small-model-evaluation',
    title: 'Small Model Evaluation Research',
    status: 'Open',
    updated: '2026-12-29',
    category: 'Model evaluation',
    summary:
      'How do small language models perform across different tasks, evaluation methods, inference settings and machines? This programme gathers evidence that other people can check and repeat.',
    searchDescription:
      'Join North Star research on small language models: what they can really do, tested in ways others can repeat. Open worldwide, with no university needed.',
    facts: {
      experience: 'All levels. Some assignments need more.',
      skills: 'Careful analysis and clear writing. Python, statistics or model inference for some tasks.',
      contribution: 'One agreed research task, documented from start to finish',
      prerequisites: 'Interest in AI evaluation and a willingness to follow a research method',
      deliverables: 'Set for each assignment, such as a report, a dataset or a replication',
      review: 'Checked against seven published criteria',
    },
    overview: [
      'Small language models run on ordinary computers, which makes them the models most people can own and control. What they can really do is harder to pin down. The same model can score differently when the prompt, the decoding settings, the quantization or the machine changes.',
      'Give it tools, a memory or extra attempts, and the score can go up while the model itself stays exactly the same. Unless those effects are pulled apart, a score says little about the model.',
      'Contributors will test small models under controlled conditions, work out where each gain or failure comes from, and leave enough behind for someone else to repeat the work.',
    ],
    question:
      'How can we evaluate small language models reliably across different tasks and system configurations, while distinguishing the capabilities of the underlying model from improvements introduced by external tools, memory, additional computation or other system components?',
    areas: [
      {
        group: 'What a model can do',
        items: [
          'Model capability evaluation',
          'Reasoning and problem-solving',
          'Instruction following',
          'Mathematical and scientific tasks',
          'Coding and debugging',
          'Hallucination and factual reliability',
        ],
      },
      {
        group: 'What the system adds, and what it costs',
        items: [
          'Inference-time computation',
          'Harness and system comparisons',
          'Resource efficiency and computational cost',
        ],
      },
      {
        group: 'How we measure it',
        items: ['Evaluation methodology', 'Benchmark design and independent replication'],
      },
    ],
    basics: [
      'An interest in artificial intelligence and how models are evaluated',
      'A basic understanding of research, experiments or analytical work',
      'Willingness to follow a research method and document what you find',
      'The ability to explain your findings clearly',
    ],
    advanced: ['Python', 'machine learning', 'statistics', 'benchmarking', 'model inference', 'research experience'],
    noExpertsNote:
      'You don’t need advanced programming to take part. Reviewing literature, writing tasks, checking results and independent analysis are research contributions too.',
    activities: [
      'Study how models behave across selected tasks',
      'Run controlled evaluations',
      'Compare baseline and experimental configurations',
      'Design or validate benchmark tasks',
      'Analyse performance, failures and resource use',
      'Document observations and limitations',
      'Help reproduce and independently verify findings',
    ],
    deliverables: [
      'Experiment reports',
      'Evaluation datasets or benchmark tasks',
      'Reproducible test results',
      'Python scripts or tooling',
      'Statistical analyses',
      'Literature reviews',
      'Independent replication reports',
      'Technical documentation',
      'Research findings and recommendations',
    ],
    whoCanApply:
      'Students, independent researchers, developers, academics, engineers and AI enthusiasts, from anywhere in the world. You don’t need to belong to a university.',
  },
];

export const opportunityPath = (o: Pick<Opportunity, 'slug'>) => `/north-star/opportunities/${o.slug}`;

/* ---------- ways to contribute ---------- */

export const contributionAreas: { id: string; name: string; body: string }[] = [
  {
    id: 'research',
    name: 'Research and experimentation',
    body: 'Turn a question into an experiment that could prove us wrong, then run it.',
  },
  {
    id: 'evaluation',
    name: 'Model evaluation',
    body: 'Test models under controlled conditions and explain where they succeed and fail.',
  },
  {
    id: 'benchmarks',
    name: 'Benchmark and dataset development',
    body: 'Write tasks in a field you know, with answers that can be checked, or test the tasks others wrote.',
  },
  {
    id: 'replication',
    name: 'Independent replication',
    body: 'Repeat a result on your own machine and report what you got, whether it matches or not.',
  },
  {
    id: 'mathematics',
    name: 'Mathematics and scientific analysis',
    body: 'Check the statistics, find the confounds and tell us how much a result can really support.',
  },
  {
    id: 'literature',
    name: 'Literature reviews',
    body: 'Find who got there first, what they showed and what is still open.',
  },
  {
    id: 'engineering',
    name: 'Software engineering',
    body: 'Build and test the tools that run experiments, record them and make them repeatable.',
  },
  {
    id: 'hardware',
    name: 'Hardware and infrastructure',
    body: 'Run experiments on processors and graphics cards we don’t have, or measure what they cost in energy.',
  },
  {
    id: 'documentation',
    name: 'Documentation',
    body: 'Make methods, results and instructions clear enough for a stranger to follow.',
  },
  {
    id: 'academic',
    name: 'Academic collaboration',
    body: 'Connect the work to a thesis, a lab or a course.',
  },
];

/* ---------- projects ---------- */

export type ProjectStatus = 'Preparing' | 'Under way' | 'Finished' | 'Stopped';

export interface ResearchProject {
  /** Used in links to it (/north-star/projects#<id>). Never change it after publishing. */
  id: string;
  name: string;
  status: ProjectStatus;
  question: string;
  description: string;
  methodology: string;
  /** What is running right now. Leave empty when nothing is. */
  activeExperiments: string[];
  /** Leave empty until there is a result, positive or negative. */
  findings: string[];
  limitations: string;
  contributors: string[];
  related: { label: string; to: string }[];
}

// Everything here repeats what /north-star already says in public (src/data/northStar.ts).
export const projects: ResearchProject[] = [
  {
    id: 'frozen-model-extraction',
    name: 'Frozen-model extraction',
    status: 'Preparing',
    question: 'How much more can a model do when its weights never change?',
    description:
      'We keep the weights fixed and measure what better inference, memory, verification and use of compute can add. This is our current priority.',
    methodology:
      'Each method is compared with the same model on its own, and with simply asking it again, at the same compute budget. Every gain is reported with what it cost.',
    activeExperiments: [],
    findings: [],
    limitations:
      'We have one test model and one 4 GB graphics card, so early results may not carry over to other models or machines.',
    contributors: ['LocalHouseLLM'],
    related: [
      { label: 'Current test setup', to: '/north-star#now' },
      { label: 'Why repetition is the baseline', to: '/north-star#the-baseline-to-beat' },
    ],
  },
  {
    id: 'benchmark',
    name: 'The North\u00a0Star benchmark',
    status: 'Under way',
    question: 'How do we tell a real gain in ability from a better score on familiar tasks?',
    description:
      'A set of tasks for testing whether a method makes a model more capable. The first version has 52 tasks.',
    methodology:
      'Part of the benchmark is sealed and has not been opened. It is held back so that no method can be tuned to it.',
    activeExperiments: [],
    findings: [],
    limitations: 'We wrote every task ourselves, so the benchmark shares our blind spots. It needs tasks from other people.',
    contributors: ['LocalHouseLLM'],
    related: [
      { label: 'The research foundation', to: '/north-star#research-foundation' },
      { label: 'Write a task', to: '/north-star#help' },
    ],
  },
];

/* ---------- partnerships ---------- */

/** Only institutions with a signed agreement and permission to be named here. */
export const partners: { name: string; href: string; about: string }[] = [];

export const partnerKinds = [
  'Universities',
  'Research laboratories',
  'Faculty members',
  'Student research groups',
  'Independent research institutions',
  'Academic societies',
];

export const collaborations: { name: string; body: string }[] = [
  {
    name: 'Supervised student projects',
    body: 'A thesis, dissertation or course project built around one of our open questions, supervised by your faculty.',
  },
  { name: 'Joint experiments', body: 'One question, one agreed method and two teams able to check each other.' },
  { name: 'Benchmark development', body: 'Tasks and answers from specialists in a field we don’t know well enough.' },
  { name: 'Workshops', body: 'Sessions on evaluating models, reproducing results or running experiments on small hardware.' },
  { name: 'Internships', body: 'Research placements agreed with your institution, under its rules.' },
  { name: 'Research publications', body: 'Papers written together, with authorship settled by the venue’s criteria.' },
];
