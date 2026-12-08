import type {BirthBasis, BirthInput, Branch, Position, RelationSignal, Stem, TenGod} from './index.js';
import type {ComprehensiveChartResult, PALACE_STARS_CONVENTION} from './service.js';

export const PALACE_CHANGES_VERSION: 'palace-changes-v1-preview';

export interface PalaceChangesOptions {
  policy: typeof PALACE_CHANGES_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
}

interface PalaceChangeEvidence {
  layer: 'stem' | 'branch';
  anchorPosition: 'day';
  otherPosition: Exclude<Position, 'day'>;
  anchor: Stem | Branch;
  other: Stem | Branch;
  signal: RelationSignal | null;
  distance: number;
  adjacent: boolean;
}

export interface PalaceChangeReview {
  palaceId: string;
  palaceName: string;
  baseStar: TenGod;
  sourceAdditionalStar: TenGod;
  source: string;
  competingSource: string | null;
  status: 'matched' | 'no-match' | 'unavailable' | 'unresolved-source';
  reason: 'relation-not-observed' | 'missing-pillar' | 'hour-clash-reference-inconsistent' | null;
  evidence: PalaceChangeEvidence | null;
}

export interface PalaceChange {
  palaceId: string;
  palaceName: string;
  baseStar: TenGod;
  additionalStar: TenGod;
  source: string;
  evidence: PalaceChangeEvidence & {signal: RelationSignal};
  effectConfirmed: null;
}

export interface PalaceChangesResult {
  version: typeof PALACE_CHANGES_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  status: 'matched' | 'no-applicable-source-rule' | 'partial' | 'restricted';
  completeHour: boolean;
  selectionAuthority: false;
  actualOutcome: null;
  reviews: PalaceChangeReview[];
  changes: PalaceChange[];
  limitations: string[];
}

export function analyzePalaceChanges(input: PalaceChangesOptions & {
  birth: BirthInput;
  birthBasis: BirthBasis;
}): PalaceChangesResult;

export function projectPalaceChanges(result: ComprehensiveChartResult, input: PalaceChangesOptions): PalaceChangesResult;
