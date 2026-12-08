import type {
  BirthInput, Direction, Element, HiddenStem, PolicyInput, Position, Stem, solarTermInstant,
} from './index.js';

export type UsefulElementAuthorityV4Input = PolicyInput<'useful-element-authority-v4'> & {
  birth?: (BirthInput & {period?: {start: [number, number]; end: [number, number]}}) | null;
};

type BalanceDirection = NonNullable<Direction>;
type BalanceStatus = 'directional-hypothesis' | 'conditional-branches' | 'unavailable';
type ObservationStatus = 'diagnostic' | 'partial' | 'unavailable';
type ReviewStatus = BalanceStatus | 'partial';

interface MethodSummary<Id, Status> {
  id: Id;
  status: Status;
  meaning: string;
  selectionAuthority: false;
}

export type UsefulElementMethodSummary =
  | MethodSummary<'balance', BalanceStatus>
  | MethodSummary<'climate' | 'pattern' | 'mediation' | 'remedy', ObservationStatus>;

export type UsefulElementPatternAnchorKind =
  | 'month-principal' | 'month-hidden-projection' | 'month-formation' | 'month-peer-class';

type ClimateCandidateKind = 'baseline-group' | 'conditional-alternative';

export type UsefulElementCalendarPredicate = {when: string} & (
  | {matched: boolean | null; termIndex: number; term: ReturnType<typeof solarTermInstant>; deltaMinutes: number}
  | {matched: null; termIndex?: never; term?: never; deltaMinutes?: never}
);

export interface UsefulElementStructuralPredicate {
  when: string;
  clauses: {
    kind: 'present' | 'absent' | 'visible';
    stem: Stem;
    exactVisible: Position[];
    exactHidden: {position: Position; role: HiddenStem['role']}[];
    matched: boolean | null;
  }[];
  matched: boolean | null;
  conditionResolved: false;
  selectionAuthority: false;
}

interface UsefulElementClimateCandidateBase {
  id: string;
  order: number;
  stems: Stem[];
  sourceId: string;
  section: string;
  conditionResolved: false;
  selectionAuthority: false;
  confirmed: false;
}

export type UsefulElementClimateCandidate = UsefulElementClimateCandidateBase & (
  | {kind: 'baseline-group'; when: null; groups: Stem[][]; calendarPredicate: null; structuralPredicate: null}
  | {kind: 'conditional-alternative'; when: string; groups: Stem[][] | null;
     calendarPredicate: UsefulElementCalendarPredicate | null;
     structuralPredicate: UsefulElementStructuralPredicate | null}
);

export interface UsefulElementMethodEvidence {
  element: Element;
  balanceBranches: {direction: BalanceDirection; candidate: boolean}[];
  climateRequirements: {candidateId: string; kind: ClimateCandidateKind; stems: Stem[]; conditionResolved: false}[];
  patternAnchors: {candidateId: string; kind: UsefulElementPatternAnchorKind; stems: Stem[];
    role: 'pattern-anchor-not-favorable-element'}[];
  patternAssistants: {candidateId: string; routeId: string; occurrenceId: string; stem: Stem;
    role: 'structural-assistant'}[];
  mediationPaths: {from: Element; to: Element; robustTopTwo: boolean | null;
    reviewStatus: 'supplement-hypothesis' | 'local-route-observed' | 'access-limited' | 'not-robust-top-two' | null}[];
  remedyPaths: {motifIndex: number; presentRemedy: boolean;
    targetContext: {dayReference: boolean; monthPrincipal: boolean; sameElementAsMonth: boolean;
      receivesMonthGeneration: boolean};
    desirableTargetConfirmed: false}[];
  favorable: null;
  unfavorable: null;
  selectionAuthority: false;
}

interface CandidateMembership {
  overlap: Element[];
  outsideBalanceCandidates: Element[];
}

export interface UsefulElementMethodComparison {
  assumedDirection: BalanceDirection;
  climateBaseline: CandidateMembership;
  climateConditional: CandidateMembership;
  patternAssistants: CandidateMembership;
  mediationRobust: CandidateMembership;
  remedyObserved: CandidateMembership;
  comparisonMeans: 'candidate-membership-only';
}

interface NoUsefulElementDecision {
  usefulElement: null;
  favorableElements: null;
  unfavorableElements: null;
  confirmed: false;
}

export interface UsefulElementFiveMethodReview {
  methods: UsefulElementMethodSummary[];
  elements: UsefulElementMethodEvidence[];
  comparisons: UsefulElementMethodComparison[];
  ordinaryChartAssumption: true;
  decision: NoUsefulElementDecision & {
    status: 'withheld' | 'unavailable';
    reasons: string[];
    ranking: null;
    score: null;
    selectionAuthority: false;
  };
}

type ClimateTermReview =
  | {status: 'not-applicable'; conditions: []}
  | {status: 'unresolved'; reason: string; conditions: UsefulElementCalendarPredicate[]}
  | {status: 'observed' | 'boundary-unresolved'; timeBasis: 'UTC+09:00-table-minute';
     conditions: UsefulElementCalendarPredicate[]};

export interface UsefulElementAuthorityV4Result extends NoUsefulElementDecision {
  version: 'useful-element-authority-v4';
  assessment: 'conditional-authority-and-anchor-relations-only';
  anchorBasis: 'useful-element-authority-v2';
  fiveMethodReview: UsefulElementFiveMethodReview;
  sourceReview: {
    climate: Record<string, unknown> & {
      version: 'climate-useful-element-v5';
      completeHour: boolean;
      status: ObservationStatus;
      temporal?: ClimateTermReview;
    };
    candidates: UsefulElementClimateCandidate[];
    selectionAuthority: false;
    confirmed: false;
  };
  review: Record<string, unknown> & {version: 'parallel-doctrine-review-v3'; status: ReviewStatus};
  authority: Record<string, unknown> & {status: ReviewStatus | 'withheld'; selectionAuthority: false};
  patternReview: Record<string, unknown> & {version: 'pattern-useful-element-v3'; status: ObservationStatus};
  conditionalSourceAlternatives: (Pick<Extract<UsefulElementClimateCandidate, {kind: 'conditional-alternative'}>,
    'when' | 'stems' | 'groups' | 'calendarPredicate' | 'conditionResolved' | 'selectionAuthority' | 'confirmed'> &
    {evidence: unknown[]})[];
}
