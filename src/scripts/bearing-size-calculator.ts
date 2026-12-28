// Client controller for /bearing-size-calculator/.
// Matches exact ISO 15:2017 metric boundary dimensions to deep-groove ball
// bearing model numbers using the same dataset behind the bearing size chart.

import {
  BEARING_SIZE_ROWS,
  bearingModelPath,
  matchBearingBySize,
  type BearingSeries,
  type BearingSizeRow,
} from '../data/bearing-size-lookup';
import {
  INVALID_INPUT_MESSAGE,
  NO_MATCH_MESSAGE,
  RESULTS_HEADING,
} from '../data/bearing-size-calculator-content';

const FORM_ID = 'bearing-size-form';
const RESULT_ID = 'bearing-size-result';
const BORE_ID = 'bore-input';
const OD_ID = 'od-input';
const WIDTH_ID = 'width-input';

// ISO 15:2017 dimension series for the tracked model series.
const SERIES_LABEL: Record<BearingSeries, string> = {
  '6000': '10',
  '6200': '02',
  '6300': '03',
};

let initialized = false;

interface DimensionQuery {
  bore: number;
  od: number;
  width: number;
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function anchor(href: string, className: string, text: string): HTMLAnchorElement {
  const link = element('a', className, text);
  link.href = href;
  return link;
}

// Reads one required dimension in millimetres. Blank, non-numeric, non-finite,
// zero or negative input returns null so missing values never derive a result.
function readPositiveDimension(input: HTMLInputElement): number | null {
  const raw = input.value.trim();
  if (raw === '') return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) return null;
  return value;
}

function renderMatch(row: BearingSizeRow): HTMLLIElement {
  const path = bearingModelPath(row.model);
  const item = element('li', 'border-b border-theme pb-3 last:border-b-0 last:pb-0');

  const header = element('div', 'flex flex-wrap items-baseline gap-x-2 gap-y-1');
  header.append(
    element('span', 'text-xs uppercase tracking-widest text-theme-muted', 'Decoded model'),
    anchor(path, 'font-mono text-lg font-semibold accent-text hover:underline', row.model),
  );
  item.append(header);

  item.append(
    element(
      'p',
      'text-sm text-theme-secondary mt-1',
      `Bore ${row.boreMm} mm × outside diameter ${row.odMm} mm × width ${row.widthMm} mm — ISO 15:2017 dimension series ${SERIES_LABEL[row.series]} (${row.series} series).`,
    ),
  );

  item.append(
    anchor(
      path,
      'inline-block mt-1 text-xs accent-text hover:underline',
      `View ${row.model} bearing specifications →`,
    ),
  );

  return item;
}

function renderMatches(
  result: HTMLElement,
  query: DimensionQuery,
  matches: BearingSizeRow[],
): void {
  result.append(element('h2', 'text-base font-semibold text-theme-primary mb-1', RESULTS_HEADING));
  result.append(
    element(
      'p',
      'text-xs text-theme-muted mb-4',
      `Required inputs (mm): bore ${query.bore}, outside diameter ${query.od}, width ${query.width}.`,
    ),
  );

  if (matches.length === 0) {
    result.append(element('p', 'text-sm text-theme-secondary', NO_MATCH_MESSAGE));
    const chartLine = element('p', 'text-xs text-theme-muted mt-3');
    chartLine.append(
      anchor('/bearing-size-chart/', 'accent-text hover:underline', 'Open the bearing size chart'),
      ' to compare nearby metric sizes.',
    );
    result.append(chartLine);
    return;
  }

  const list = element('ul', 'space-y-3');
  for (const row of matches) {
    list.append(renderMatch(row));
  }
  result.append(list);

  const next = element('p', 'text-xs text-theme-muted mt-4');
  next.append(
    'Next: check rating life in the ',
    anchor('/bearing-life-calculator/', 'accent-text hover:underline', 'Bearing Life Calculator'),
    ', or compare other sizes in the ',
    anchor('/bearing-size-chart/', 'accent-text hover:underline', 'Bearing Size Chart'),
    '.',
  );
  result.append(next);
}

export function initBearingSizeCalculator(): void {
  if (initialized) return;

  const form = document.getElementById(FORM_ID);
  const boreInput = document.getElementById(BORE_ID);
  const odInput = document.getElementById(OD_ID);
  const widthInput = document.getElementById(WIDTH_ID);
  const result = document.getElementById(RESULT_ID);

  if (
    !(form instanceof HTMLFormElement) ||
    !(boreInput instanceof HTMLInputElement) ||
    !(odInput instanceof HTMLInputElement) ||
    !(widthInput instanceof HTMLInputElement) ||
    !(result instanceof HTMLElement)
  ) {
    return;
  }

  initialized = true;

  const runLookup = (): void => {
    // Every submit clears the previous output before rendering the new state.
    result.replaceChildren();

    const bore = readPositiveDimension(boreInput);
    const od = readPositiveDimension(odInput);
    const width = readPositiveDimension(widthInput);

    if (bore === null || od === null || width === null) {
      // Invalid or missing input shows only the error message, never a result.
      result.append(element('p', 'text-sm text-red-400', INVALID_INPUT_MESSAGE));
      return;
    }

    const matches = matchBearingBySize(BEARING_SIZE_ROWS, { bore, od, width });
    renderMatches(result, { bore, od, width }, matches);
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runLookup();
  });

  // Query-string prefill and auto-lookup: ?bore=&od=&width= in millimetres.
  const params = new URLSearchParams(window.location.search);
  const hasBore = params.has('bore');
  const hasOd = params.has('od');
  const hasWidth = params.has('width');

  if (hasBore || hasOd || hasWidth) {
    if (hasBore) boreInput.value = (params.get('bore') ?? '').trim();
    if (hasOd) odInput.value = (params.get('od') ?? '').trim();
    if (hasWidth) widthInput.value = (params.get('width') ?? '').trim();
    runLookup();
  }
}
