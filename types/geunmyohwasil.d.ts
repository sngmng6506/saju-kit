import type {BirthBasis, BirthInput, NatalRelations, NatalStructure, Pillar, Position} from './index.js';
import type {ComprehensiveChartResult} from './service.js';

export const GEUNMYOHWASIL_VERSION: 'geunmyohwasil-v1-preview';
export const GEUNMYOHWASIL_TEACHING_AGE_SCHEME: 'illustrative-15-year';

export type GeunmyohwasilOptions = {policy: typeof GEUNMYOHWASIL_VERSION} & (
  | {ageScheme?: never; age?: never}
  | {ageScheme: typeof GEUNMYOHWASIL_TEACHING_AGE_SCHEME; age?: number}
);

type Symbol = 'root' | 'sprout' | 'flower' | 'fruit';
type ObservationStatus = 'observed' | 'missing-pillar' | 'restricted';

export interface GeunmyohwasilStage {
  position: Position;
  symbol: Symbol;
  hanja: '根' | '苗' | '花' | '實';
  label: string;
  status: ObservationStatus;
  pillar: Pillar | null;
  structure: NatalStructure['pillars'][Position];
}

export interface GeunmyohwasilResult {
  version: typeof GEUNMYOHWASIL_VERSION;
  source: {work: string; section: string; url: string};
  status: 'observed' | 'partial' | 'restricted';
  completeHour: boolean;
  stages: GeunmyohwasilStage[];
  links: {
    from: Position;
    to: Position;
    symbols: [Symbol, Symbol];
    status: ObservationStatus;
    relation: NatalRelations['pairs'][number] | null;
  }[];
  ageView: {
    scheme: typeof GEUNMYOHWASIL_TEACHING_AGE_SCHEME;
    source: string;
    ranges: {position: Position; fromAge: number; throughAge: number}[];
    focus: {
      age: number;
      ageBasis: 'caller-supplied-years';
      status: 'overlapping-source-boundary' | 'within-source-range' | 'outside-source-range';
      candidates: {position: Position; observationStatus: ObservationStatus}[];
    } | null;
  } | null;
  selectionAuthority: false;
  actualOutcome: null;
  limitations: string[];
}

export function analyzeGeunmyohwasil(input: GeunmyohwasilOptions & {
  birth: BirthInput;
  birthBasis: BirthBasis;
}): GeunmyohwasilResult;

export function projectGeunmyohwasil(result: ComprehensiveChartResult, input: GeunmyohwasilOptions): GeunmyohwasilResult;
