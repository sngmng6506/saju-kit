import type {BirthBasis, BirthInput, Branch, ElementRelation, Gender, RelationSignal, Stem, TemporalInstant} from './index.js';
import type {PalaceCombinedTransitResult} from './palace-combined-transit.js';
import type {PalaceAnnualBasis} from './palace-annual-transit.js';
import type {PALACE_STARS_CONVENTION} from './service.js';

export const PALACE_TRANSIT_TIMELINE_VERSION: 'palace-transit-timeline-v1-preview';

interface PalaceTransitContact {
  transitSymbol: Stem | Branch;
  natalSymbol: Stem | Branch;
  elementRelation: ElementRelation;
  repeatedBranch: boolean | null;
}

export type PalaceTransitContactChange = {
  palaceId: string;
  layer: 'stem' | 'branch';
} & (
  | {status: 'changed'; before: PalaceTransitContact; after: PalaceTransitContact;
     addedSignals: RelationSignal[]; removedSignals: RelationSignal[]}
  | {status: 'unavailable'; before: PalaceTransitContact | null; after: PalaceTransitContact | null;
     addedSignals: null; removedSignals: null}
);

interface PalaceTransitLayerComparison<FrameStatus> {
  status: 'compared' | 'partial' | 'unavailable';
  beforeStatus: FrameStatus;
  afterStatus: FrameStatus;
  changes: PalaceTransitContactChange[];
}

export interface PalaceTransitTimelineChanges {
  annual: PalaceTransitLayerComparison<NonNullable<PalaceCombinedTransitResult['annual']>['status']>;
  decade: PalaceTransitLayerComparison<PalaceCombinedTransitResult['decadeStatus']>;
}

export interface PalaceTransitTimelineTransition {
  from: TemporalInstant;
  to: TemporalInstant;
  annualYearChanged: boolean;
  decadeStatusChanged: boolean;
  decadeBandChanged: boolean | null;
  decadePhaseChanged: boolean | null;
  palaceChanges?: PalaceTransitTimelineChanges;
}

export interface PalaceTransitTimelineResult {
  version: typeof PALACE_TRANSIT_TIMELINE_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  scope: 'sampled-observations';
  annualBasis: PalaceAnnualBasis;
  frames: PalaceCombinedTransitResult[];
  transitions: PalaceTransitTimelineTransition[];
  selectionAuthority: false;
  actualOutcome: null;
}

interface PalaceTransitTimelineOptions {
  policy: typeof PALACE_TRANSIT_TIMELINE_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  birth: BirthInput;
  birthBasis: BirthBasis;
  gender?: Gender;
  targets: readonly TemporalInstant[];
  includePalaceChanges?: boolean;
  annualBasis?: PalaceAnnualBasis;
}

export function analyzePalaceTransitTimeline(input: PalaceTransitTimelineOptions & {includePalaceChanges: true}):
  PalaceTransitTimelineResult & {transitions: (PalaceTransitTimelineTransition &
    {palaceChanges: PalaceTransitTimelineChanges})[]};
export function analyzePalaceTransitTimeline(input: PalaceTransitTimelineOptions): PalaceTransitTimelineResult;
