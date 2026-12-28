/**
 * NOT ON THE SITE. How contributors would be recognised, set aside until it is wanted.
 * To bring it back: add src/pages/northstar/Recognition.tsx to src/pages.ts, src/App.tsx and
 * src/seo/routes.ts, and a link to it in researchNav (src/data/northStarResearch.ts).
 */

export type RecognitionId = 'participation' | 'verified' | 'credit' | 'fellowship' | 'authorship';

export interface Recognition {
  id: RecognitionId;
  name: string;
  /** One line, used wherever the forms of recognition are listed. */
  who: string;
  /** Fuller explanation, only on /north-star/recognition. */
  detail: string;
}

export const recognition: Recognition[] = [
  {
    id: 'participation',
    name: 'Participation Certificate',
    who: 'For completing an agreed, structured assignment.',
    detail:
      'It says you took part and finished what you agreed to do. It makes no claim about whether the findings were reviewed or accepted.',
  },
  {
    id: 'verified',
    name: 'Verified Research Contribution Certificate',
    who: 'For substantial work that has been reviewed and accepted.',
    detail:
      'It names the work and says that it passed review against the published criteria. A careful negative result can earn one just as a positive result can.',
  },
  {
    id: 'credit',
    name: 'Research Contributor Credit',
    who: 'For documented contributions to an experiment, benchmark, report or publication.',
    detail:
      'Your name, or the name you choose, appears with the work and says what you did. You can also ask not to be named.',
  },
  {
    id: 'fellowship',
    name: 'Research Fellowship',
    who: 'For selected contributors in a structured, supervised research programme.',
    detail:
      'Fellows are chosen for a defined programme with supervision. Contributing does not lead to a fellowship automatically.',
  },
  {
    id: 'authorship',
    name: 'Research Authorship',
    who: 'For contributions that meet the publication’s own authorship criteria.',
    detail: 'The criteria of the journal, conference or archive decide who is an author. We do not.',
  },
];

/** Set to true, and describe the round on /north-star/recognition, only when fellows are really being chosen. */
export const fellowshipOpen = false;
