/** One piece of a report: a heading, a paragraph, or a table as rows of cells (the first row is the header). */
export type PaperBlock = ['h2' | 'h3' | 'p', string] | ['table', string[][]];

const files = import.meta.glob<PaperBlock[]>('./*.json', { eager: true, import: 'default' });

/** Report text by archive slug, taken word for word from the PDFs by scripts/extract-papers.py. */
export const paperText: Record<string, PaperBlock[] | undefined> = Object.fromEntries(
  Object.entries(files).map(([file, blocks]) => [file.slice(2, -5), blocks]),
);
