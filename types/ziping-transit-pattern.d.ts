import type {BirthBasis, BirthInput, Branch, Gender, Position, Stem, TemporalContext, TemporalInstant, TenGod} from './index.js';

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

export interface ZipingTransitStemOccurrence {
  id: string;
  layer: 'natal' | 'daeun';
  position: Position | null;
  stem: Stem;
  tenGod: TenGod;
}

interface ConditionSnapshot {
  status: 'observed' | 'not-observed' | 'unresolved';
  byRole: {role: 'wealth' | 'resource' | 'hurting-officer'; occurrences: ZipingTransitStemOccurrence[]}[];
}

export interface ZipingTransitConditionComparison {
  id: 'officer-wealth-visible' | 'officer-resource-visible' | 'officer-hurting-officer-visible' |
    'officer-resource-with-hurting-officer';
  category: 'support' | 'pressure' | 'recovery';
  source: string;
  before: ConditionSnapshot;
  after: ConditionSnapshot;
  change: 'appeared' | 'disappeared' | 'unchanged' | 'unresolved';
  addedOccurrences: ZipingTransitStemOccurrence[];
  conditionConfirmed: null;
}

export interface ZipingTransitConditionReview {
  status: 'reviewed' | 'unresolved' | 'out-of-scope';
  candidates: {
    id: string;
    family: 'officer';
    kind: 'month-principal' | 'month-hidden-projection';
    stems: Stem[];
    conditions: ZipingTransitConditionComparison[];
  }[];
  limitations: string[];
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
  | {status: 'restricted'; sourceCase: null; natal: null; reviews: null; jianlu: null; conditionReview: null}
  | {status: 'out-of-scope' | 'partial' | 'diagnostic'; sourceCase: 'ding-chen-ren' | 'ren-hai-ji' | null;
     natal: ZipingTransitPatternEvidence; reviews: ZipingTransitPatternReviews; jianlu: ZipingJianluTransitReview;
     conditionReview: ZipingTransitConditionReview}
);

export function analyzeZipingTransitPattern(input: {
  policy: typeof ZIPING_TRANSIT_PATTERN_VERSION;
  birth: BirthInput;
  birthBasis: BirthBasis;
  target: TemporalInstant;
  gender?: Gender;
}): ZipingTransitPatternResult;
