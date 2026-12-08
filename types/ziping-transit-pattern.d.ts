import type {BirthBasis, BirthInput, Branch, Gender, Position, Stem, TemporalContext, TemporalInstant} from './index.js';

export const ZIPING_TRANSIT_PATTERN_VERSION: 'ziping-transit-pattern-v1-preview';

export type ZipingTransitConditionStatus = 'observed' | 'not-observed' | 'unresolved' | 'out-of-scope';

export interface ZipingTransitPatternEvidence {
  dayStem: Stem;
  monthBranch: Branch;
  renPositions: Position[];
  jiaPositions: Position[];
  hiddenJiaPositions: Position[];
  matchesSourceCase: boolean | null;
}

interface Review<Rule, Evidence> {
  status: ZipingTransitConditionStatus;
  rule: Rule;
  evidence: Evidence;
}

interface GroupEvidence {
  members: Branch[];
  natalOccurrences: {position: Position; branch: Branch}[];
  decadeBranch: Branch | null;
  unobservedBefore: Branch[];
  unobservedAfter: Branch[] | null;
}

export interface ZipingTransitPatternReviews {
  formation: Review<'water-group-completed-by-daeun', GroupEvidence>;
  change: Review<'wu-hurting-officer-arrives', {
    decadeStem: Stem | null;
  }>;
  counterevidence: Review<'natal-jia-with-arriving-wu', {
    decadeStem: Stem | null;
    jiaPositions: Position[];
    hiddenJiaPositions: Position[];
  }>;
}

export interface ZipingJianluTransitReview {
  natal: {
    dayStem: Stem;
    monthBranch: Branch;
    jiPositions: Position[];
    matchesSourceCase: boolean | null;
  };
  reviews: {
    change: Review<'wood-group-completed-by-daeun', GroupEvidence>;
    counterevidence: Review<'natal-geng-xin-with-wood-group', {
      metals: {stem: '경' | '신'; visiblePositions: Position[]; hiddenPositions: Position[]}[];
      exceptionConfirmed: null;
    }>;
  };
}

export type ZipingTransitPatternResult = {
  version: typeof ZIPING_TRANSIT_PATTERN_VERSION;
  source: {work: '子平真詮'; section: '論行運成格變格'; url: string};
  target: TemporalInstant;
  completeHour: boolean;
  daeun: Pick<TemporalContext['daeun'], 'status' | 'reason' | 'band'>;
  selectionAuthority: false;
  selectedPattern: null;
  actualPatternChange: null;
  actualOutcome: null;
  limitations: string[];
} & (
  | {status: 'restricted'; sourceCase: null; natal: null; reviews: null; jianlu: null}
  | {status: 'out-of-scope' | 'partial' | 'diagnostic'; sourceCase: 'ding-chen-ren' | 'ren-hai-ji' | null;
     natal: ZipingTransitPatternEvidence; reviews: ZipingTransitPatternReviews; jianlu: ZipingJianluTransitReview}
);

export function analyzeZipingTransitPattern(input: {
  policy: typeof ZIPING_TRANSIT_PATTERN_VERSION;
  birth: BirthInput;
  birthBasis: BirthBasis;
  target: TemporalInstant;
  gender?: Gender;
}): ZipingTransitPatternResult;
