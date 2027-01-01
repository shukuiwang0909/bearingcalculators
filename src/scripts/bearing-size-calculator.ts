// Client controller for /bearing-size-calculator/.
// Bidirectional exact lookup on ISO 15:2017 metric boundary dimensions:
//  - model number (e.g. 6306) -> its verified boundary dimensions in mm
//  - one, two or three dimensions -> every exact matching model number
// Uses the same dataset behind the bearing size chart; no interpolation.

import {
  BEARING_SIZE_ROWS,
  bearingModelPath,
  matchBearingByModel,
  matchBearingBySize,
  type BearingSeries,
  type BearingSizeRow,
} from '../data/bearing-size-lookup';
import {
  INVALID_INPUT_MESSAGE,
  MULTIPLE_MATCHES_NOTE,
  NO_MATCH_MESSAGE,
  RESULTS_HEADING,
  REVERSE_LOOKUP_HEADING,
} from '../data/bearing-size-calculator-content';

const FORM_ID = 'bearing-size-form';
const RESULT_ID = 'bearing-size-result';
const MODEL_ID = 'model-input';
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
  bore: number | null;
  od: number | null;
  width: number | null;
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

// Reads one optional dimension in millimetres. Blank means "not supplied";
// present but non-numeric, non-finite, zero or negative means invalid (null is
// only returned for blank so callers can tell "missing" from "bad input").
function readOptionalDimension(input: HTMLInputElement): number | null | 'invalid' {
  const raw = input.value.trim();
  if (raw === '') return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) return 'invalid';
  return value;
}

function formatDimensionList(query: DimensionQuery): string {
  const parts: string[] = [];
  if (query.bore !== null) parts.push(`bore ${query.bore}`);
  if (query.od !== null) parts.push(`outside diameter ${query.od}`);
  if (query.width !== null) parts.push(`width ${query.width}`);
  return parts.length > 0 ? parts.join(', ') : 'none supplied';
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

function renderNoMatchWithChartLink(result: HTMLElement): void {
  result.append(element('p', 'text-sm text-theme-secondary', NO_MATCH_MESSAGE));
  const chartLine = element('p', 'text-xs text-theme-muted mt-3');
  chartLine.append(
    anchor('/bearing-size-chart/', 'accent-text hover:underline', 'Open the bearing size chart'),
    ' to compare nearby metric sizes.',
  );
  result.append(chartLine);
}

function renderMatchList(result: HTMLElement, matches: BearingSizeRow[]): void {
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

// Reverse direction: a single model number decodes to its boundary dimensions.
function renderModelResult(result: HTMLElement, model: string, rows: BearingSizeRow[]): void {
  result.append(
    element('h2', 'text-base font-semibold text-theme-primary mb-1', REVERSE_LOOKUP_HEADING),
  );

  if (rows.length === 0) {
    result.append(
      element(
        'p',
        'text-sm text-theme-secondary',
        `Model ${model} is a valid bearing number, but its boundary dimensions are not in this site's verified 6000, 6200 and 6300 series chart data, so no values are shown. Missing or unknown values are never derived.`,
      ),
    );
    renderNoMatchWithChartLink(result);
    return;
  }

  result.append(element('p', 'text-xs text-theme-muted mb-4', `Decoded model: ${model}.`));
  renderMatchList(result, rows);
}

// Forward direction: one, two or three dimensions list every exact match.
function renderDimensionResult(
  result: HTMLElement,
  query: DimensionQuery,
  matches: BearingSizeRow[],
): void {
  result.append(element('h2', 'text-base font-semibold text-theme-primary mb-1', RESULTS_HEADING));
  result.append(
    element(
      'p',
      'text-xs text-theme-muted mb-4',
      `Required inputs (mm): ${formatDimensionList(query)}.`,
    ),
  );

  const suppliedCount = [query.bore, query.od, query.width].filter((v) => v !== null).length;
  if (suppliedCount > 0 && suppliedCount < 3) {
    result.append(
      element('p', 'text-xs text-theme-secondary mb-4', MULTIPLE_MATCHES_NOTE),
    );
  }

  if (matches.length === 0) {
    renderNoMatchWithChartLink(result);
    return;
  }

  renderMatchList(result, matches);
}

export function initBearingSizeCalculator(): void {
  if (initialized) return;

  const form = document.getElementById(FORM_ID);
  const modelInput = document.getElementById(MODEL_ID);
  const boreInput = document.getElementById(BORE_ID);
  const odInput = document.getElementById(OD_ID);
  const widthInput = document.getElementById(WIDTH_ID);
  const result = document.getElementById(RESULT_ID);

  if (
    !(form instanceof HTMLFormElement) ||
    !(modelInput instanceof HTMLInputElement) ||
    !(boreInput instanceof HTMLInputElement) ||
    !(odInput instanceof HTMLInputElement) ||
    !(widthInput instanceof HTMLInputElement) ||
    !(result instanceof HTMLElement)
  ) {
    return;
  }

  initialized = true;

  const runLookup = (): void => {
    // Every submit clears the previous output (including stale result links)
    // before rendering the new state.
    result.replaceChildren();

    const modelRaw = modelInput.value.trim();
    const bore = readOptionalDimension(boreInput);
    const od = readOptionalDimension(odInput);
    const width = readOptionalDimension(widthInput);

    // A model number takes priority and decodes to exact dimensions.
    if (modelRaw !== '') {
      const modelResult = matchBearingByModel(BEARING_SIZE_ROWS, modelRaw);
      if (!modelResult.ok) {
        result.append(element('p', 'text-sm text-red-400', modelResult.error));
        return;
      }
      renderModelResult(result, modelResult.model, modelResult.rows);
      return;
    }

    // Without a model, at least one dimension must be supplied.
    if (bore === null && od === null && width === null) {
      result.append(element('p', 'text-sm text-red-400', INVALID_INPUT_MESSAGE));
      return;
    }

    // Any present-but-invalid dimension is an error, never a guess.
    if (bore === 'invalid' || od === 'invalid' || width === 'invalid') {
      result.append(element('p', 'text-sm text-red-400', INVALID_INPUT_MESSAGE));
      return;
    }

    const query: DimensionQuery = { bore, od, width };
    const matches = matchBearingBySize(BEARING_SIZE_ROWS, {
      bore: bore === null ? undefined : bore,
      od: od === null ? undefined : od,
      width: width === null ? undefined : width,
    });
    renderDimensionResult(result, query, matches);
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runLookup();
  });

  // Query-string prefill and auto-lookup: ?model=6306 or ?bore=&od=&width= (mm).
  const params = new URLSearchParams(window.location.search);
  const hasModel = params.has('model');
  const hasBore = params.has('bore');
  const hasOd = params.has('od');
  const hasWidth = params.has('width');

  if (hasModel || hasBore || hasOd || hasWidth) {
    if (hasModel) modelInput.value = (params.get('model') ?? '').trim();
    if (hasBore) boreInput.value = (params.get('bore') ?? '').trim();
    if (hasOd) odInput.value = (params.get('od') ?? '').trim();
    if (hasWidth) widthInput.value = (params.get('width') ?? '').trim();
    runLookup();
  }
}
