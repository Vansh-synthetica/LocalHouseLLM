"""Turns the report PDFs in public/papers into text the archive pages can show.

    pip install pymupdf
    python scripts/extract-papers.py

Writes src/data/papers/<slug>.json: a list of blocks, [kind, text], where kind is
h2, h3, p or table (table text is a list of rows). The words are the PDF's own.
Run it again when a PDF changes, and add a line to PAPERS for a new report.
"""
import json
import re
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
PAPERS = {
    'highest-impact-optimization-layers': '01_LocalHouseLLM_Highest-Impact_Optimization_Layers.pdf',
    'the-hidden-layer': '02_LocalHouseLLM_The_Hidden_Layer.pdf',
    'historical-evolution-gpu-inference': '03_LocalHouseLLM_Historical_Evolution_GPU_Inference.pdf',
    'kv-cache-optimization': '04_LocalHouseLLM_KV_Cache_Optimization.pdf',
    'niche-local-acceleration-techniques': '05_LocalHouseLLM_Niche_Local_Acceleration_Techniques.pdf',
    'five-layer-execution-stack': '06_LocalHouseLLM_Five-Layer_Execution_Stack.pdf',
}
BODY = 9.2  # body text size in every report
TABLE = 6.3  # table text size
SUBHEAD = 1200268  # subheadings are set apart by colour; plain bold is only a run-in lead


def lines_of(page, tables):
    """Text lines in reading order, with pieces on the same baseline joined."""
    tables = [pymupdf.Rect(t.bbox) for t in tables]
    rows = []
    for block in page.get_text('dict')['blocks']:
        for line in block.get('lines', []):
            spans = [s for s in line['spans'] if s['text'].strip()]
            if not spans or any(pymupdf.Rect(line['bbox']).intersects(t) for t in tables):
                continue
            y = spans[0]['origin'][1]
            if rows and abs(rows[-1]['y'] - y) < 1:
                rows[-1]['spans'] += line['spans']
            else:
                rows.append({'y': y, 'x': line['bbox'][0], 'x1': 0, 'spans': list(line['spans'])})
            rows[-1]['x1'] = line['bbox'][2]
    return rows


def table_rows(page, table):
    """Cell text built from separate words, because the cells wrap mid-phrase."""
    words = page.get_text('words')
    inside = lambda w, c: c[0] <= (w[0] + w[2]) / 2 <= c[2] and c[1] <= (w[1] + w[3]) / 2 <= c[3]
    cell = lambda c: re.sub(r'(\w)- (?=\w)', r'\1-', ' '.join(w[4] for w in words if c and inside(w, c)))
    return [[cell(c) for c in row.cells] for row in table.rows]


def extract(pdf):
    blocks = []
    last = None  # the previous body line, to tell a wrapped line from a new paragraph
    for page in pymupdf.open(pdf):
        # Finding tables is slow, so only look on pages that have text in the table size.
        sizes = {round(s['size'], 1) for b in page.get_text('dict')['blocks'] for l in b.get('lines', []) for s in l['spans']}
        tables = page.find_tables().tables if TABLE in sizes else []
        items = [(r['y'], 'line', r) for r in lines_of(page, tables)]
        items += [(t.bbox[1], 'table', table_rows(page, t)) for t in tables]
        for y, kind, item in sorted(items, key=lambda i: i[0]):
            if kind == 'table':
                rows = item
                if blocks and blocks[-1][0] == 'table' and len(blocks[-1][1][0]) == len(rows[0]):
                    blocks[-1][1].extend(rows[1:] if rows[0] == blocks[-1][1][0] else rows)
                else:
                    blocks.append(['table', rows])
                last = None
                continue
            spans = item['spans']
            text = re.sub(r'\s+', ' ', ''.join(s['text'] for s in spans)).strip()
            size = round(spans[0]['size'], 1)
            subhead = all(s['color'] == SUBHEAD for s in spans if s['text'].strip())
            if size == 11.0:
                kind = 'h2'
            elif size == BODY and subhead:
                kind = 'h3'
            elif size == BODY and 'Oblique' not in spans[0]['font']:
                kind = 'p'
            else:
                continue  # cover lines, page footers
            gap = y - last['y'] if last and last['page'] == page.number else None
            if last and last['kind'] == kind and (
                (gap is not None and 0 < gap < 15.5) or (gap is None and kind == 'p' and not re.search(r'[.:!?]$', blocks[-1][1]))
            ):
                joiner = '' if blocks[-1][1].endswith('-') else ' '
                blocks[-1][1] += joiner + text
            else:
                blocks.append([kind, text])
            last = {'y': y, 'kind': kind, 'page': page.number}
    # The cover repeats the company name and the title before the first section.
    first = next(i for i, b in enumerate(blocks) if b[0] == 'h2')
    return blocks[first:]


def convert(slug):
    blocks = extract(ROOT / 'public/papers' / PAPERS[slug])
    (ROOT / f'src/data/papers/{slug}.json').write_text(json.dumps(blocks, ensure_ascii=False, indent=0) + '\n', encoding='utf-8')
    return f'{slug}: {len(blocks)} blocks'


if __name__ == '__main__':
    (ROOT / 'src/data/papers').mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(max_workers=3) as pool:
        print(*pool.map(convert, PAPERS), sep='\n')
