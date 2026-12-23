// Slug-scoped long-form content for the 6306-bearing page.
// Keeps the 6306 answer blocks separate from the shared bearing, interchange
// and quote data structures in bearing-models.ts and brand-cross-ref.ts.

export interface Bearing6306WorkedExampleStep {
  label: string;
  expression: string;
  result: string;
  note?: string;
}

export interface Bearing6306WorkedExample {
  title: string;
  introduction: string;
  inputs: {
    dynamicLoadRatingC: number;
    equivalentDynamicLoadP: number;
    speedRpm: number;
    lifeExponent: number;
  };
  steps: Bearing6306WorkedExampleStep[];
  conclusion: string;
}

export interface Bearing6306DesignationRow {
  code: string;
  meaning: string;
}

export interface Bearing6306Designation {
  title: string;
  introduction: string;
  rows: Bearing6306DesignationRow[];
  summary: string;
}

export interface Bearing6306ComparisonRow {
  model: string;
  dynamicLoadRatingC: number;
  relativeL10: number;
}

export interface Bearing6306ComparisonTable {
  title: string;
  introduction: string;
  basis: string;
  rows: Bearing6306ComparisonRow[];
  note: string;
}

export interface Bearing6306SpeedLimits {
  title: string;
  introduction: string;
  greaseRpm: number;
  oilRpm: number;
  note: string;
}

export interface Bearing6306InternalLink {
  href: string;
  label: string;
  description: string;
}

export interface Bearing6306Content {
  slug: string;
  workedExample: Bearing6306WorkedExample;
  designation: Bearing6306Designation;
  comparisonTable: Bearing6306ComparisonTable;
  speedLimits: Bearing6306SpeedLimits;
  internalLinks: Bearing6306InternalLink[];
}

export const BEARING_6306_CONTENT: Bearing6306Content = {
  slug: '6306-bearing',
  workedExample: {
    title: 'Worked ISO 281 L10h example for the 6306 bearing',
    introduction:
      'The 6306 has a dynamic load rating C = 28.1 kN. For an equivalent dynamic load P = 5 kN at n = 1500 rpm, the ISO 281 basic rating life is calculated as follows.',
    inputs: {
      dynamicLoadRatingC: 28.1,
      equivalentDynamicLoadP: 5,
      speedRpm: 1500,
      lifeExponent: 3,
    },
    steps: [
      {
        label: 'Load ratio',
        expression: 'C / P = 28.1 / 5 = 5.62',
        result: '5.62',
      },
      {
        label: 'Basic rating life in million revolutions',
        expression: '(C / P)^3 = (28.1 / 5)^3 = 5.62^3 = 177.5 million revolutions',
        result: '177.5 million revolutions',
      },
      {
        label: 'Convert to operating hours',
        expression: 'L10h = 10^6 / (60 × 1500) × 177.5 = 1,972 h',
        result: '≈ 1,970 h',
        note: 'The unrounded conversion gives about 1,972 hours; rounded to three significant figures this is approximately 1,970 hours.',
      },
    ],
    conclusion:
      'At C = 28.1 kN, P = 5 kN and 1500 rpm, the 6306 bearing has an L10 life of 177.5 million revolutions, or approximately 1,970 operating hours at 90% reliability.',
  },
  designation: {
    title: 'What the 6306 designation means',
    introduction:
      'The 6306 number follows the standard rolling bearing designation structure: bearing type, diameter series and bore code.',
    rows: [
      {
        code: '6',
        meaning: 'Deep groove ball bearing — the most common radial bearing type, carrying radial loads and moderate axial loads in both directions.',
      },
      {
        code: '3',
        meaning: 'Medium diameter series — a heavier cross-section than the 6200 light/medium series at the same bore, giving a higher load rating.',
      },
      {
        code: '06',
        meaning: 'Bore code 06 — for bore codes 04 and above, multiply by 5: 06 × 5 = 30 mm bore diameter.',
      },
    ],
    summary:
      '6306 therefore identifies a deep groove ball bearing in the medium diameter series with a 30 mm bore.',
  },
  comparisonTable: {
    title: 'Dynamic load comparison: 6305 vs 6306 vs 6308',
    introduction:
      'Because L10 life scales with the cube of the dynamic load rating for ball bearings, small differences in C produce large differences in life at the same load and speed.',
    basis:
      'Relative L10 at equal load is proportional to C^3 and is normalized to the 6306 at 1.00: relative L10 = (C / 28.1)^3.',
    rows: [
      {
        model: '6305',
        dynamicLoadRatingC: 22.5,
        relativeL10: 0.51,
      },
      {
        model: '6306',
        dynamicLoadRatingC: 28.1,
        relativeL10: 1.0,
      },
      {
        model: '6308',
        dynamicLoadRatingC: 41.0,
        relativeL10: 3.11,
      },
    ],
    note:
      'At equal load, the 6305 delivers about 51% of the 6306 life, while the 6308 delivers about 3.11 times the 6306 life. Values are rounded from the cube ratio (22.5/28.1)^3 = 0.513 and (41.0/28.1)^3 = 3.106.',
  },
  speedLimits: {
    title: 'Speed limits for the 6306 bearing',
    introduction:
      'The catalogue limiting speeds for the 6306 are 10,000 rpm with grease lubrication and 13,000 rpm with oil lubrication.',
    greaseRpm: 10000,
    oilRpm: 13000,
    note:
      'These are thermal reference limits under standard test conditions. Actual permissible speed in service depends on load, lubrication method, cage type, fit and heat dissipation.',
  },
  internalLinks: [
    {
      href: '/bearing-life-calculator/',
      label: 'ISO 281 bearing life calculator',
      description: 'Enter C, P and rpm to calculate L10 life in million revolutions and operating hours for any bearing.',
    },
    {
      href: '/blog/how-to-read-bearing-part-number/',
      label: 'How to read a bearing part number',
      description: 'Decode bearing type, series, bore code, seals and clearance suffixes across major brands.',
    },
  ],
};

export default BEARING_6306_CONTENT;
