// User-facing copy for /bearing-size-calculator/
// English only. All bearing dimensions are in millimetres (mm).

export interface FaqItem {
  question: string;
  answer: string;
}

export interface DimensionInputs {
  bore: number;
  od: number;
  width: number;
}

export interface DimensionExample {
  model: string;
  bore: number;
  od: number;
  width: number;
}

export interface WorkedExample {
  heading: string;
  summary: string;
  requiredInputsNote: string;
  decodedResultNote: string;
  inputs: DimensionInputs;
  resultModel: string;
  furtherExamples: DimensionExample[];
}

export const TITLE = 'Bearing Size Calculator — Metric Bearing Lookup | BearingCalculators';

export const META_DESCRIPTION =
  'Bearing Size Calculator: enter a bore, outside diameter and width in millimetres to find matching 6000, 6200 and 6300 series deep-groove ball bearing model numbers per ISO 15:2017.';

export const H1 = 'Bearing Size Calculator';

export const INTRO =
  'This Bearing Size Calculator matches a bore, outside diameter and width in millimetres against the ISO 15:2017 boundary dimensions for 6000, 6200 and 6300 series deep-groove ball bearings. Enter all three dimensions to find the matching model number from the bearing size chart data used on this site.';

export const FIELD_LABELS = {
  bore: 'Bore (mm)',
  od: 'Outside diameter (mm)',
  width: 'Width (mm)',
} as const;

export const SUBMIT_LABEL = 'Find bearing model';

export const RESULTS_HEADING = 'Matching bearing models';

export const REVERSE_LOOKUP_HEADING = 'Look up dimensions from a model number';

export const REVERSE_LOOKUP_COPY =
  'You can also work in the reverse direction: enter a standard 6000, 6200 or 6300 series model number, such as 6306, to see its ISO 15:2017 boundary dimensions. Model 6306 decodes to a bore of 30 mm, an outside diameter of 72 mm and a width of 19 mm (30×72×19 mm). The decoded dimensions are returned from the site bearing size chart data and are shown in millimetres (mm); the calculator never interpolates or estimates missing values.';

export const PARTIAL_LOOKUP_HEADING = 'Partial dimensions: one or two values';

export const PARTIAL_LOOKUP_COPY =
  'Entering any one or two of bore, outside diameter and width — for example a bore of 30 mm on its own — lists every model in the 6000, 6200 and 6300 series data whose dimensions match exactly. Partial inputs can return multiple exact matches: a 30 mm bore returns every chart-backed model with a 30 mm bore, such as 6006 (30×55×13 mm), 6206 (30×62×16 mm) and 6306 (30×72×19 mm). Results are exact chart matches only; no interpolation, approximate matches or invented values are shown.';

export const MULTIPLE_MATCHES_NOTE =
  'One or two dimensions can match several models. Every result is an exact ISO 15:2017 boundary-dimension match from the site bearing data, in millimetres (mm).';

export const MODEL_EXAMPLE_NOTE =
  'Example: model 6306 → bore 30 mm × outside diameter 72 mm × width 19 mm (30×72×19 mm), ISO 15:2017 dimension series 03. Example: bore 30 mm → all matching models in the chart data (6006, 6206, 6306).';

export const EMPTY_STATE =
  'Enter the bore, outside diameter and width in millimetres, then choose Find bearing model to see matching bearing model numbers.';

export const INVALID_INPUT_MESSAGE =
  'Enter a positive number in millimetres for bore, outside diameter and width. No result is calculated until all three values are present and valid.';

export const NO_MATCH_MESSAGE =
  'No bearing in the 6000, 6200 or 6300 series data matches these dimensions exactly. Check that all three values are in millimetres, or compare nearby sizes in the bearing size chart.';

export const SOURCE_NOTE =
  'Primary source: ISO 15:2017 (Rolling bearings — Radial bearings — Boundary dimensions, general plan), boundary dimension tables for dimension series 10, 02 and 03. Bore, outside diameter and width are given in millimetres (mm).';

export const WORKED_EXAMPLE: WorkedExample = {
  heading: 'Worked example: 17 mm × 40 mm × 12 mm',
  summary:
    'Under ISO 15:2017 dimension series 02, a 17 mm bore, 40 mm outside diameter and 12 mm width correspond to a 6203 deep-groove ball bearing. Independently checked against the site bearing data, the three required inputs decode to model 6203. Further checks: 20 mm × 47 mm × 14 mm → 6204, and 30 mm × 72 mm × 19 mm → 6306.',
  requiredInputsNote: 'Required inputs (mm): bore 17, outside diameter 40, width 12.',
  decodedResultNote: 'Decoded model number: 6203.',
  inputs: { bore: 17, od: 40, width: 12 },
  resultModel: '6203',
  furtherExamples: [
    { model: '6204', bore: 20, od: 47, width: 14 },
    { model: '6306', bore: 30, od: 72, width: 19 },
  ],
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How do I use the bearing size calculator?',
    answer:
      'Enter the bore, outside diameter and width in millimetres and choose Find bearing model. The calculator compares all three values with the ISO 15:2017 boundary dimensions for 6000, 6200 and 6300 series deep-groove ball bearings and shows matching model numbers. A result is shown only when every input is a valid positive number.',
  },
  {
    question: 'What bearing is 17 × 40 × 12 mm?',
    answer:
      'A 17 mm bore, 40 mm outside diameter and 12 mm width match a 6203 deep-groove ball bearing. Other checked examples are 20 mm × 47 mm × 14 mm → 6204 and 30 mm × 72 mm × 19 mm → 6306.',
  },
  {
    question: 'How do I find bearing dimensions from a model number?',
    answer:
      'Enter a standard model number such as 6306 and the calculator returns its ISO 15:2017 boundary dimensions from the site bearing data: bore 30 mm, outside diameter 72 mm and width 19 mm (30×72×19 mm). Dimensions are always shown in millimetres, and no value is interpolated or estimated.',
  },
  {
    question: 'What happens if I enter only one or two dimensions?',
    answer:
      'One or two dimensions can return multiple exact matches. For example, entering only a 30 mm bore lists every chart-backed model with a 30 mm bore: 6006 (30×55×13 mm), 6206 (30×62×16 mm) and 6306 (30×72×19 mm). The lookup lists exact ISO 15:2017 matches only — it never interpolates or invents approximate results.',
  },
  {
    question: 'Which bearing series and standard does the calculator cover?',
    answer:
      'It covers 6000, 6200 and 6300 series deep-groove ball bearings using ISO 15:2017 dimension series 10, 02 and 03. Bore, outside diameter and width are all in millimetres.',
  },
  {
    question: 'Why does the calculator show no match?',
    answer:
      'The lookup requires an exact match on bore, outside diameter and width in millimetres. Missing or unknown values do not produce a derived result. If these dimensions are not in the data, check the bearing size chart or verify the measurements.',
  },
];
