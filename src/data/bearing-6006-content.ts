// Slug-scoped long-form content for the 6006-bearing page.
// Mirrors the 6004 content conventions: published catalogue facts (C = 13.3 kN)
// are kept separate from explicitly illustrative calculation inputs (P, n, p).
// Method source: ISO 281:2007, Rolling bearings — Dynamic load ratings and
// rating life, basic rating-life formulas (Clause 4.1 and Clause 4.4).

export interface Bearing6006WorkedExampleStep {
  label: string;
  expression: string;
  result: string;
  note?: string;
}

export interface Bearing6006Content {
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
    steps: Bearing6006WorkedExampleStep[];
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

export const BEARING_6006_CONTENT: Bearing6006Content = {
  slug: '6006-bearing',
  workedExample: {
    title: 'Worked ISO 281 L10h example for the 6006 bearing',
    introduction:
      'The 6006 has a published dynamic load rating C = 13.3 kN (catalogue fact). The following is a reproducible basic rating-life calculation per ISO 281:2007, using clearly stated assumed inputs.',
    methodSource:
      'Method source: ISO 281:2007, Rolling bearings — Dynamic load ratings and rating life, basic rating-life formulas (Clause 4.1 and Clause 4.4): L10 = (C/P)^p in millions of revolutions, and L10h = L10 × 10^6 / (60 × n) in hours, with life exponent p = 3 for ball bearings. Units: C and P in kN, n in rpm.',
    inputs: {
      dynamicLoadRatingC: 13.3,
      equivalentDynamicLoadP: 2,
      speedRpm: 3000,
      lifeExponent: 3,
    },
    inputNote:
      'Only C = 13.3 kN is a published catalogue value for this bearing. P = 2 kN, n = 3,000 rpm and p = 3 are explicitly illustrative assumed inputs chosen for this example — they are not catalogue data, not measured service conditions, and not required operating conditions. If any required input (C, P, n or p) is unknown, no L10 result can be derived; substitute your own application values to re-run the calculation.',
    steps: [
      {
        label: 'Load ratio',
        expression: 'C / P = 13.3 kN / 2 kN = 6.65',
        result: '6.65 (dimensionless)',
      },
      {
        label: 'Basic rating life in millions of revolutions',
        expression: 'L10 = (C / P)^p = 6.65^3 = 294.065125 million revolutions',
        result: '≈ 294.1 million revolutions',
        note: '6.65^3 = 6.65 × 6.65 × 6.65 = 294.065125, rounded to 294.1.',
      },
      {
        label: 'Convert to operating hours',
        expression: 'L10h = 10^6 / (60 × 3,000) × 294.065125 = 1,633.695… hours',
        result: '≈ 1,634 hours',
        note: 'L10h = L10 × 10^6 / (60 × n), with n in rpm. 10^6 / (60 × 3,000) = 5.555…, and 5.555… × 294.065125 = 1,633.695…, rounded to 1,634 hours.',
      },
    ],
    conclusion:
      'With the published C = 13.3 kN and the illustrative inputs P = 2 kN and n = 3,000 rpm, the 6006 bearing has a basic rating life L10 of 294.065125 million revolutions, displayed as approximately 294.1 million revolutions, equivalent to approximately 1,634 operating hours.',
    reliabilityNote:
      'L10 is the basic rating life at 90% reliability: under identical reference conditions, 90% of a large group of identical 6006 bearings are expected to reach or exceed this life before fatigue failure.',
    serviceLifeNote:
      'This is the ISO 281 basic rating life — a standardized comparison value under reference conditions, not a prediction of actual service life. Actual service life also depends on lubrication, contamination, mounting, fits, temperature and vibration.',
  },
  designation: {
    title: 'What the 6006 designation means',
    introduction:
      'The 6006 number follows the standard rolling bearing designation structure: bearing type, diameter series and bore code (per ISO 15:2017 and the ISO bearing designation system).',
    rows: [
      {
        code: '6',
        meaning: 'Deep-groove ball bearing — the most common radial bearing type, carrying radial loads and moderate axial loads in both directions.',
      },
      {
        code: '0',
        meaning: 'Diameter series 0 — the extra-thin/light cross-section of the 6000 series, giving a smaller OD than the 6200 and 6300 series at the same bore.',
      },
      {
        code: '06',
        meaning: 'Bore code 06 — for bore codes 04 and above, multiply by 5: 06 × 5 = 30 mm bore diameter.',
      },
    ],
    summary:
      '6006 therefore identifies a deep-groove ball bearing in diameter series 0 with a 30 mm bore.',
  },
  internalLinks: [
    {
      href: '/bearing-life-calculator/',
      label: 'ISO 281 bearing life calculator',
      description: 'Enter C, P and rpm to calculate L10 life in million revolutions and operating hours for any bearing, including the 6006 with C = 13.3 kN.',
    },
    {
      href: '/bearing-size-chart/',
      label: 'Bearing size chart',
      description: 'Compare 6006 dimensions and load ratings with the full 6000, 6200 and 6300 series range.',
    },
    {
      href: '/6005-bearing/',
      label: '6005 bearing — next size down',
      description: '25 mm bore, 47 mm OD in the same extra-thin 6000 series, with C = 11.2 kN.',
    },
    {
      href: '/6004-bearing/',
      label: '6004 bearing — 20 mm bore',
      description: '20 mm bore, 42 mm OD in the same 6000 series, with C = 9.38 kN and its own worked ISO 281 example.',
    },
    {
      href: '/6306-bearing/',
      label: '6306 bearing — same bore, heavier section',
      description: '30 mm bore, 72 mm OD in the medium 6300 series, with C = 28.1 kN for higher loads.',
    },
    {
      href: '/blog/iso-281-bearing-life-calculation/',
      label: 'ISO 281 bearing life calculation explained',
      description: 'How the L10 and L10h formulas work, the p = 3 exponent for ball bearings, and common calculation errors.',
    },
  ],
};

export default BEARING_6006_CONTENT;
