import type {BirthBasis, BirthInput, Gender, TemporalInstant} from './index.js';
import type {PalaceCombinedTransitResult} from './palace-combined-transit.js';
import type {PALACE_STARS_CONVENTION} from './service.js';

export const PALACE_TRANSIT_TIMELINE_VERSION: 'palace-transit-timeline-v1-preview';

export interface PalaceTransitTimelineTransition {
  from: TemporalInstant;
  to: TemporalInstant;
  annualYearChanged: boolean;
  decadeStatusChanged: boolean;
  decadeBandChanged: boolean | null;
  decadePhaseChanged: boolean | null;
}

export interface PalaceTransitTimelineResult {
  version: typeof PALACE_TRANSIT_TIMELINE_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  scope: 'sampled-observations';
  frames: PalaceCombinedTransitResult[];
  transitions: PalaceTransitTimelineTransition[];
  selectionAuthority: false;
  actualOutcome: null;
}

export function analyzePalaceTransitTimeline(input: {
  policy: typeof PALACE_TRANSIT_TIMELINE_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  birth: BirthInput;
  birthBasis: BirthBasis;
  gender?: Gender;
  targets: readonly TemporalInstant[];
}): PalaceTransitTimelineResult;
