import type {BirthBasis, BirthInput, Branch, DecadeBand, ElementRelation, Gender,
  MinuteDaeun, RelationSignal, Stem, TemporalObservations} from './index.js';
import type {AnnualPalaceLink, PALACE_STARS_CONVENTION} from './service.js';

export const PALACE_DECADE_TRANSIT_VERSION: 'palace-decade-transit-v1-preview';

type DecadeLinkBase = Pick<AnnualPalaceLink, 'palaceId' | 'palaceName' | 'position' | 'layer' | 'occupants' | 'effectsConfirmed'>;

export type DecadePalaceLink = DecadeLinkBase & (
  | {status: 'missing-pillar'; evidence: null}
  | {status: 'observed'; evidence: {
      decadeSymbol: Stem | Branch;
      natalSymbol: Stem | Branch;
      elementRelation: ElementRelation;
      signals: RelationSignal[];
      repeatedBranch?: boolean;
    }}
);

type TransitLayer = TemporalObservations['layers'][number];
type DecadeGroup = TemporalObservations['groups']['combined'][number] & {palaceIds: string[]};

interface PalaceDecadePhaseBase {
  nominalFromYear: number;
  nominalThroughYear: number;
  palaceLinks: DecadePalaceLink[];
}

export type PalaceDecadePhase = PalaceDecadePhaseBase & (
  | {layer: 'stem'; arrival: TransitLayer['stem']; groupLinks: []}
  | {layer: 'branch'; arrival: TransitLayer['branch']; groupLinks: DecadeGroup[]}
);

export interface PalaceDecadeTransitResult {
  version: typeof PALACE_DECADE_TRANSIT_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  year: number;
  yearBasis: 'gregorian-year-band';
  completeHour: boolean;
  sources: {fiveYearScope: string; layerPriority: string; split: string};
  selectionAuthority: false;
  actualOutcome: null;
  limitations: string[];
  status: 'observed' | 'before-birth' | 'restricted' | 'unavailable' | 'outside-bands';
  reason: 'year-precedes-birth-year' | 'provisional-chart' | 'missing-exact-supported-hour' |
    'before-first-band' | 'after-last-band' | null;
  calculation: (Pick<MinuteDaeun, 'direction' | 'startAge' | 'startAgeRange' | 'ageSystem' | 'precision'> &
    {policy: 'movement-minute-v6'}) | null;
  band: DecadeBand | null;
  phases: PalaceDecadePhase[];
  phaseFocus: {
    status: 'nominal-year' | 'approximate-boundary';
    nominalSplitYear: number;
    transitionConfirmed: false;
    layers: ('stem' | 'branch')[];
  } | null;
}

export function analyzePalaceDecadeTransit(input: {
  policy: typeof PALACE_DECADE_TRANSIT_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  birth: BirthInput;
  birthBasis: BirthBasis;
  gender: Gender;
  year: number;
}): PalaceDecadeTransitResult;
