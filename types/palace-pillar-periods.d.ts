import type {BirthBasis, BirthInput, Pillar, Position} from './index.js';
import type {ComprehensiveChartResult, PALACE_STARS_CONVENTION, PalaceStarResult} from './service.js';

export const PALACE_PILLAR_PERIODS_VERSION: 'palace-pillar-periods-v1-preview';

export interface PalacePillarPeriodsOptions {
  policy: typeof PALACE_PILLAR_PERIODS_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  age?: number;
}

export interface PalacePillarPeriod {
  position: Position;
  label: string;
  nominalFromAge: number;
  nominalToAge: number | null;
  startsNear: boolean;
  endsAt: 'approximate-age' | 'later-life';
  source: string;
}

type ObservationStatus = 'observed' | 'missing-pillar' | 'restricted';

export interface PalacePillarPeriodObservation extends PalacePillarPeriod {
  status: ObservationStatus;
  pillar: Pillar | null;
  palaces: PalaceStarResult['palaces'];
}

export interface PalacePillarPeriodsResult {
  version: typeof PALACE_PILLAR_PERIODS_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  status: PalaceStarResult['status'];
  completeHour: boolean;
  hiddenStemsBasis: string;
  sources: {chapter: string; rangeVariation: string};
  phases: PalacePillarPeriodObservation[];
  focus: {
    age: number;
    ageBasis: 'caller-supplied-years';
    status: 'approximate-boundary' | 'nominal-range';
    candidates: {position: Position; observationStatus: ObservationStatus}[];
  } | null;
  selectionAuthority: false;
  actualOutcome: null;
  limitations: string[];
}

export function listPalacePillarPeriods(): PalacePillarPeriod[];
export function analyzePalacePillarPeriods(input: PalacePillarPeriodsOptions & {
  birth: BirthInput;
  birthBasis: BirthBasis;
}): PalacePillarPeriodsResult;
export function projectPalacePillarPeriods(result: ComprehensiveChartResult, input: PalacePillarPeriodsOptions): PalacePillarPeriodsResult;
