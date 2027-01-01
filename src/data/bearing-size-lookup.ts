// ISO 15:2017 — Rolling bearings — Radial bearings — Boundary dimensions, general plan
// Dimension series 10 (6000), 02 (6200) and 03 (6300); all boundary dimensions in millimetres (mm).
//
// Source: ISO 15:2017, Tables 1–3 (dimension series 10, 02, 03), cross-checked against the
// SKF General Catalogue deep groove ball bearing tables. Rows are derived from the canonical
// metric boundary dimensions already held in src/data/bearing-models.ts so the two datasets
// cannot drift apart.
//
// Independently checked example: ISO 15:2017 dimension series 02 lists 6203 as 17 mm bore ×
// 40 mm OD × 12 mm width (SKF 6203: 17×40×12 mm), and dimension series 03 lists 6306 as
// 30 mm bore × 72 mm OD × 19 mm width (SKF 6306: 30×72×19 mm). A near miss such as
// 17×41×12 mm is not an ISO 15:2017 combination and therefore yields no match.
//
// Reverse lookup is equally exact: model 6306 decodes to bore 30 mm × OD 72 mm × width 19 mm.
// A single dimension can match several models — e.g. bore 30 mm matches 6006 (30×55×13 mm),
// 6206 (30×62×16 mm) and 6306 (30×72×19 mm) — so partial inputs can return multiple matches
// and every match is an exact chart entry, never an approximation.
//
// No interpolation, nearest-fit or derived bearing numbers are produced here: results are
// exact chart rows matching every supplied input, and missing or unknown values never yield
// a derived answer.

import { BEARINGS } from './bearing-models';

export type BearingSeries = '6000' | '6200' | '6300';

export interface BearingSizeRow {
  /** Model number, e.g. '6203', matching the dynamic route /[model]-bearing/. */
  model: string;
  /** ISO 15:2017 dimension series: 10 -> 6000, 02 -> 6200, 03 -> 6300. */
  series: BearingSeries;
  /** Bore diameter d, in millimetres. */
  boreMm: number;
  /** Outer diameter D, in millimetres. */
  odMm: number;
  /** Width B, in millimetres. */
  widthMm: number;
}

export interface BearingSizeQuery {
  bore?: unknown;
  od?: unknown;
  width?: unknown;
}

function isTrackedSeries(series: string): series is BearingSeries {
  return series === '6000' || series === '6200' || series === '6300';
}

/**
 * Deep groove ball bearing rows with ISO 15:2017 metric boundary dimensions,
 * derived from the BEARINGS dataset (src/data/bearing-models.ts).
 */
export const BEARING_SIZE_ROWS: BearingSizeRow[] = BEARINGS
  .filter((b) => b.type === 'deep-groove-ball' && isTrackedSeries(b.series))
  .map((b) => ({
    model: b.model,
    series: b.series as BearingSeries,
    boreMm: b.dimensions.bore,
    odMm: b.dimensions.od,
    widthMm: b.dimensions.width,
  }))
  .sort((a, b) => a.series.localeCompare(b.series) || a.boreMm - b.boreMm || a.model.localeCompare(b.model));

function isPositiveFinite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

/**
 * Exact-match dimension lookup on the supplied millimetre values. Any nonempty
 * subset of bore, OD and width is honoured: each supplied dimension must match
 * exactly, and every matching 6000/6200/6300 series row is returned. Partial
 * inputs (one or two dimensions) can therefore return multiple models — e.g.
 * bore 30 mm returns 6006, 6206 and 6306 — while a full three-dimension query
 * such as 17×40×12 mm returns only 6203.
 *
 * Inputs that are absent (undefined) are simply not filtered on. Inputs that are
 * present but invalid — blank strings, non-numeric values, NaN, Infinity, zero
 * or negatives — make the whole query return an empty array: never a guessed,
 * interpolated or nearest bearing.
 */
export function matchBearingBySize(
  rows: readonly BearingSizeRow[],
  query: BearingSizeQuery = {},
): BearingSizeRow[] {
  const { bore, od, width } = query;
  const supplied: { value: unknown; field: 'boreMm' | 'odMm' | 'widthMm' }[] = [
    { value: bore, field: 'boreMm' },
    { value: od, field: 'odMm' },
    { value: width, field: 'widthMm' },
  ];
  const active = supplied.filter((entry) => entry.value !== undefined && entry.value !== null && entry.value !== '');
  if (active.length === 0) {
    return [];
  }
  for (const entry of active) {
    if (!isPositiveFinite(entry.value)) {
      return [];
    }
  }
  return rows.filter((row) =>
    active.every((entry) => row[entry.field] === (entry.value as number)),
  );
}

/** Loose user-typed model strings that still identify a standard 6xxx model. */
const MODEL_INPUT_PATTERN = /^\s*(\d{4})(?:\s*(?:bearing|ball\s+bearing))?(?:[-\s]?[A-Za-z0-9/]*)?\s*$/i;

/** Valid ISO 15:2017 boundary-dimension models tracked on this site. */
const TRACKED_MODEL_PATTERN = /^[63]0\d{2}$/;

export type ModelLookupResult =
  | { ok: true; model: string; rows: BearingSizeRow[] }
  | { ok: false; error: string };

/**
 * Normalizes a visitor-typed model string such as '6306', '6306 bearing' or
 * ' 6306 ' to a bare four-digit model number. Returns null for incomplete or
 * malformed input (empty strings, non-4-digit codes, dimension strings like
 * '30x72x19') so callers can show a clear error instead of a stale guess.
 */
export function normalizeBearingModel(input: unknown): string | null {
  if (typeof input !== 'string') {
    return null;
  }
  const match = MODEL_INPUT_PATTERN.exec(input);
  if (!match) {
    return null;
  }
  const model = match[1];
  return TRACKED_MODEL_PATTERN.test(model) ? model : null;
}

/**
 * Reverse lookup: resolves a standard 6000/6200/6300 series model number to its
 * verified ISO 15:2017 boundary dimensions from the chart (e.g. '6306' ->
 * bore 30 mm × OD 72 mm × width 19 mm). Invalid or incomplete input returns an
 * explicit error result; a well-formed but untracked model returns ok with an
 * empty rows array. Missing or unknown values are never derived.
 */
export function matchBearingByModel(
  rows: readonly BearingSizeRow[],
  input: unknown,
): ModelLookupResult {
  const model = normalizeBearingModel(input);
  if (model === null) {
    return {
      ok: false,
      error:
        'Enter a standard 6000, 6200 or 6300 series model number (for example 6306) to look up its ISO 15:2017 boundary dimensions in mm.',
    };
  }
  return { ok: true, model, rows: rows.filter((row) => row.model === model) };
}

/**
 * Site path for a model, consistent with src/pages/[slug]/index.astro
 * (e.g. '6203' -> '/6203-bearing/').
 */
export function bearingModelPath(model: string): string {
  return `/${model.toLowerCase()}-bearing/`;
}

/** Slug used by the dynamic route for a model (e.g. '6203' -> '6203-bearing'). */
export function bearingModelSlug(model: string): string {
  return `${model.toLowerCase()}-bearing`;
}
