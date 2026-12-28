// Metric boundary-dimension lookup for deep-groove ball bearings.
//
// Primary source: ISO 15:2017, "Rolling bearings — Radial bearings —
// Boundary dimensions, general plan" (dimension series 10, 02 and 03;
// bore d, outside diameter D and width B in millimetres).
//
// The rows below are NOT re-typed by hand: every row is derived from
// BEARINGS in src/data/bearing-models.ts, which records ISO 15:2017 +
// SKF General Catalogue verified data. Keeping one source of numbers means
// the lookup and the model pages cannot drift apart.
//
// Independently checked example: 20 mm bore x 47 mm OD x 14 mm width
// matches 6204 only (dimension series 02). SKF's published 6204 boundary
// dimensions are 20 x 47 x 14 mm, and the same figures appear in the
// ISO 15:2017 table for dimension series 02.
//
// Matching is exact: bore, OD and width must all be finite, positive numbers
// that equal a single table row. Unknown, partial, blank or non-numeric
// input returns [] - nothing is interpolated, rounded or nearest-fit.

import { BEARINGS } from './bearing-models';

export const BEARING_SERIES = ['6000', '6200', '6300'] as const;
export type BearingSeries = (typeof BEARING_SERIES)[number];

export interface BearingSizeRow {
  model: string;
  series: BearingSeries;
  boreMm: number;
  odMm: number;
  widthMm: number;
  /** Dynamic model route slug, e.g. 6203 -> "6203-bearing". */
  slug: string;
  /** Matching model page URL, e.g. 6203 -> "/6203-bearing/". */
  href: string;
}

const SERIES_SET: ReadonlySet<string> = new Set<string>(BEARING_SERIES);

function isBearingSeries(value: string): value is BearingSeries {
  return SERIES_SET.has(value);
}

/** Slug used by src/pages/[slug]/index.astro: `${model.toLowerCase()}-bearing`. */
export function bearingModelSlug(model: string): string {
  return `${model.trim().toLowerCase()}-bearing`;
}

/** Root-relative URL of the model page, with trailing slash. */
export function bearingModelHref(model: string): string {
  return `/${bearingModelSlug(model)}/`;
}

/**
 * ISO 15:2017 deep-groove ball bearing boundary dimensions (mm), derived from
 * src/data/bearing-models.ts. Covers dimension series 10 (6000), 02 (6200)
 * and 03 (6300).
 */
export const BEARING_SIZE_ROWS: readonly BearingSizeRow[] = Object.freeze(
  BEARINGS.filter((b) => isBearingSeries(b.series))
    .map((b) => {
      const series = b.series as BearingSeries;
      return {
        model: b.model,
        series,
        boreMm: b.dimensions.bore,
        odMm: b.dimensions.od,
        widthMm: b.dimensions.width,
        slug: bearingModelSlug(b.model),
        href: bearingModelHref(b.model),
      };
    })
    .sort(
      (a, b) =>
        a.series.localeCompare(b.series) ||
        a.boreMm - b.boreMm ||
        a.model.localeCompare(b.model),
    ),
);

// Convenience aliases for consumers.
export const bearingSizeRows = BEARING_SIZE_ROWS;
export const BEARING_LOOKUP_ROWS = BEARING_SIZE_ROWS;

export type BearingSizeInput = number | string | null | undefined;

export interface BearingSizeQuery {
  bore?: BearingSizeInput;
  od?: BearingSizeInput;
  width?: BearingSizeInput;
}

/**
 * Accepts a finite positive decimal number or numeric string; rejects blanks,
 * non-numeric text, NaN, Infinity, zero and negatives.
 */
function toPositiveFinite(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmed)) return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

/**
 * Exact-match lookup of deep-groove ball bearing rows by metric boundary
 * dimensions in mm.
 *
 * Primary signature: matchBearingBySize(rows, { bore, od, width })
 * Convenience signature: matchBearingBySize(bore, od, width[, rows])
 *   (defaults to BEARING_SIZE_ROWS)
 *
 * Returns every row whose bore, OD and width all equal the inputs exactly.
 * Any missing, blank, non-numeric, non-finite, zero or negative value returns
 * an empty array - there is no interpolation, nearest-fit or derived model.
 */
export function matchBearingBySize(
  rows: readonly BearingSizeRow[],
  query: BearingSizeQuery | null | undefined,
): BearingSizeRow[];
export function matchBearingBySize(
  bore: BearingSizeInput,
  od: BearingSizeInput,
  width: BearingSizeInput,
  rows?: readonly BearingSizeRow[],
): BearingSizeRow[];
export function matchBearingBySize(
  rowsOrBore: readonly BearingSizeRow[] | BearingSizeInput,
  queryOrOd?: BearingSizeQuery | BearingSizeInput,
  widthArg?: BearingSizeInput,
  rowsArg: readonly BearingSizeRow[] = BEARING_SIZE_ROWS,
): BearingSizeRow[] {
  let rows: readonly BearingSizeRow[];
  let boreRaw: unknown;
  let odRaw: unknown;
  let widthRaw: unknown;

  if (Array.isArray(rowsOrBore)) {
    rows = rowsOrBore as readonly BearingSizeRow[];
    if (queryOrOd === null || typeof queryOrOd !== 'object') return [];
    const query = queryOrOd as BearingSizeQuery;
    boreRaw = query.bore;
    odRaw = query.od;
    widthRaw = query.width;
  } else {
    rows = Array.isArray(rowsArg) ? rowsArg : BEARING_SIZE_ROWS;
    boreRaw = rowsOrBore;
    odRaw = queryOrOd;
    widthRaw = widthArg;
  }

  const bore = toPositiveFinite(boreRaw);
  const od = toPositiveFinite(odRaw);
  const width = toPositiveFinite(widthRaw);

  if (bore === null || od === null || width === null) return [];

  return rows.filter(
    (row) => row.boreMm === bore && row.odMm === od && row.widthMm === width,
  );
}
