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
// No interpolation, nearest-fit or derived bearing numbers are produced here: only exact
// matches on all three finite positive inputs are returned.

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
 * Exact-match lookup: returns rows whose bore, OD and width all equal the supplied
 * millimetre values. Missing, blank, non-numeric, non-finite, zero or negative inputs
 * return an empty array — never a guessed, interpolated or nearest bearing.
 */
export function matchBearingBySize(
  rows: readonly BearingSizeRow[],
  query: BearingSizeQuery = {},
): BearingSizeRow[] {
  const { bore, od, width } = query;
  if (!isPositiveFinite(bore) || !isPositiveFinite(od) || !isPositiveFinite(width)) {
    return [];
  }
  return rows.filter(
    (row) => row.boreMm === bore && row.odMm === od && row.widthMm === width,
  );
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
