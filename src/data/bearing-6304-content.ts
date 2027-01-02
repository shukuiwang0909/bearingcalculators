// Slug-scoped long-form content for the 6304-bearing page.
// Follows the established 6006 content conventions: published catalogue facts
// (C = 15.9 kN) are kept separate from explicitly illustrative calculation
// inputs (P, n, p). Method source: ISO 281:2007, Rolling bearings — Dynamic
// load ratings and rating life, basic rating-life formulas (Clause 4.1 and
// Clause 4.4). Boundary dimensions/designation context: ISO 15:2017.

export interface Bearing6304WorkedExampleStep {
  label: string;
  expression: string;
  result: string;
  note?: string;
}

export interface Bearing6304Content {
  slug: string;
  workedExample: {
    title: string;
    introduction: string;
    methodSource: string;
    inputs: {
      dynamicLoadRatingC: number;
      equivalentDynamicLoadP: number;
      speedRpm: number;
      lifeExponent: number;
    };
    inputNote: string;
    steps: Bearing6304WorkedExampleStep[];
    conclusion: string;
    reliabilityNote: string;
    serviceLifeNote: string;
  };
  designation: {
    title: string;
    introduction: string;
    rows: { code: string; meaning: string }[];
    summary: string;
  };
  internalLinks: { href: string; label: string; description: string }[];
}

export const BEARING_6304_CONTENT: Bearing6304Content = {
  slug: '6304-bearing',
  workedExample: {
    title: 'Worked ISO 281 L10h example for the 6304 bearing',
    introduction:
      'The 6304 has a published dynamic load rating C = 15.9 kN (catalogue fact). The following is a reproducible basic rating-life calculation per ISO 281:2007, using clearly stated illustrative assumed inputs.',
    methodSource:
      'Method source: ISO 281:2007, Rolling bearings — Dynamic load ratings and rating life, basic rating-life formulas (Clause 4.1 and Clause 4.4): L10 = (C/P)^p in millions of revolutions, and L10h = L10 × 10^6 / (60 × n) in hours, with life exponent p = 3 for ball bearings. Units: C and P in kN, n in min^-1 (rpm).',
    inputs: {
      dynamicLoadRatingC: 15.9,
      equivalentDynamicLoadP: 2,
      speedRpm: 3000,
      lifeExponent: 3,
    },
    inputNote:
      'Only C = 15.9 kN is a published catalogue value for this bearing. P = 2 kN, n = 3,000 rpm and p = 3 are explicitly illustrative assumed inputs chosen for this example — they are not catalogue data, not measured service conditions, and not required operating conditions. If any required input (C, P, n or p) is unknown, no L10 result can be derived; substitute your own application values to re-run the calculation.',
    steps: [
      {
        label: 'Load ratio',
        expression: 'C / P = 15.9 kN / 2 kN = 7.95',
        result: '7.95 (dimensionless)',
      },
      {
        label: 'Basic rating life in millions of revolutions',
        expression: 'L10 = (C / P)^p = 7.95^3 = 502.459875 million revolutions',
        result: '≈ 502.5 million revolutions',
        note: '7.95^3 = 7.95 × 7.95 × 7.95 = 502.459875, shown as about 502.5 million revolutions.',
      },
      {
        label: 'Convert to operating hours',
        expression: 'L10h = 10^6 / (60 × 3,000 min^-1) × 502.459875 = 2,791.44375 hours',
        result: '≈ 2,791 hours at 90% reliability',
        note: 'L10h = L10 × 10^6 / (60 × n), with n in min^-1. 10^6 / (60 × 3,000) = 5.555… rev/hour per million, and 5.555… × 502.459875 = 2,791.44375, rounded to about 2,791 hours.',
      },
    ],
    conclusion:
      'With the published C = 15.9 kN and the illustrative inputs P = 2 kN and n = 3,000 rpm, the 6304 bearing has a basic rating life L10 of 502.459875 million revolutions (about 502.5 million revolutions), equivalent to 2,791.44375 operating hours — about 2,791 hours.',
    reliabilityNote:
      'L10 is the basic rating life at 90% reliability: under identical reference conditions, 90% of a large group of identical 6304 bearings are expected to reach or exceed this life before fatigue failure.',
    serviceLifeNote:
      'This is the ISO 281 basic rating life — a standardized comparison value under reference conditions, not a prediction of actual service life. Actual service life also depends on lubrication, contamination, mounting, fits, temperature and vibration.',
  },
  designation: {
    title: 'What the 6304 designation means',
    introduction:
      'The 6304 number follows the standard rolling bearing designation structure — bearing type, diameter series and bore code — per ISO 15:2017 for boundary dimensions and designation context.',
    rows: [
      {
        code: '6',
        meaning: 'Deep-groove ball bearing — the most common radial bearing type, carrying radial loads and moderate axial loads in both directions.',
      },
      {
        code: '3',
        meaning: 'Diameter series 3 — a heavier, larger cross-section than the 6200 medium series at the same bore, giving a higher dynamic load rating C (15.9 kN vs 12.8 kN for the 6204).',
      },
      {
        code: '04',
        meaning: 'Bore code 04 — for bore codes 04 and above, multiply by 5: 04 × 5 = 20 mm bore diameter.',
      },
    ],
    summary:
      '6304 therefore identifies a deep-groove ball bearing in diameter series 3 with a 20 mm bore — the heavier-section companion to the 20 mm bore 6204 (light/medium series).',
  },
  internalLinks: [
    {
      href: '/bearing-life-calculator/',
      label: 'ISO 281 bearing life calculator',
      description: 'Enter C, P and rpm to calculate L10 life in million revolutions and operating hours for any bearing, including the 6304 with C = 15.9 kN.',
    },
    {
      href: '/bearing-size-chart/',
      label: 'Bearing size chart',
      description: 'Compare 6304 dimensions and load ratings with the full 6000, 6200 and 6300 series range.',
    },
    {
      href: '/6204-bearing/',
      label: '6204 bearing — same bore, lighter section',
      description: '20 mm bore, 47 mm OD in the medium 6200 series, with C = 12.8 kN — the lighter alternative at the same shaft size.',
    },
    {
      href: '/6305-bearing/',
      label: '6305 bearing — next size up',
      description: '25 mm bore, 62 mm OD in the same medium 6300 series, with C = 22.5 kN.',
    },
    {
      href: '/6306-bearing/',
      label: '6306 bearing — 30 mm bore',
      description: '30 mm bore, 72 mm OD in the same 6300 series, with C = 28.1 kN for higher loads.',
    },
  ],
};

export default BEARING_6304_CONTENT;
