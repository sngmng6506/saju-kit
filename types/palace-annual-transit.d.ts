import type {
  BirthBasis, BirthInput, Branch, ElementRelation, Position, RelationSignal, Stem, TemporalCalendar,
  TemporalInstant, TemporalObservations,
} from './index.js';
import type {PALACE_STARS_CONVENTION, PalaceStarOccupant} from './service.js';

export const PALACE_ANNUAL_TRANSIT_VERSION: 'palace-annual-transit-v1-preview';
export type PalaceAnnualBasis = 'ipchun' | 'winter-solstice';

interface AnnualPalaceLinkBase {
  palaceId: string;
  palaceName: string;
  position: Position;
  layer: 'stem' | 'branch';
  occupants: PalaceStarOccupant[];
  effectsConfirmed: false;
}
export type AnnualPalaceLink = AnnualPalaceLinkBase & (
  | {status: 'missing-pillar'; evidence: null}
  | {status: 'observed'; evidence: {
      annualSymbol: Stem | Branch;
      natalSymbol: Stem | Branch;
      elementRelation: ElementRelation;
      signals: RelationSignal[];
      repeatedBranch?: boolean;
    }}
);

export interface PalaceAnnualTransitResult {
  version: typeof PALACE_ANNUAL_TRANSIT_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  timeBasis: 'UTC+09:00';
  annualBasis: PalaceAnnualBasis;
  calendar: TemporalCalendar['seun'];
  status: 'observed' | 'partial' | 'before-birth' | 'restricted';
  completeHour: boolean;
  sources: {annual: string; application: string; boundary: string};
  selectionAuthority: false;
  actualOutcome: null;
  limitations: string[];
  observationsFrom: Omit<TemporalInstant, 'timeBasis'> | null;
  arrival: TemporalObservations['layers'][number] | null;
  palaceLinks: AnnualPalaceLink[];
  groupLinks: (TemporalObservations['groups']['combined'][number] & {palaceIds: string[]})[];
}

export function analyzePalaceAnnualTransit(input: {
  policy: typeof PALACE_ANNUAL_TRANSIT_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  birth: BirthInput;
  birthBasis: BirthBasis;
  year: number;
  annualBasis?: PalaceAnnualBasis;
}): PalaceAnnualTransitResult;
