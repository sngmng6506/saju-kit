import type {BirthBasis, BirthInput, Branch, ElementRelation, Gender, RelationSignal, Stem, TemporalInstant} from './index.js';
import type {PALACE_STARS_CONVENTION} from './service.js';
import type {PalaceAnnualBasis, PalaceAnnualTransitResult} from './palace-annual-transit.js';
import type {PalaceDecadeTransitResult} from './palace-decade-transit.js';

export const PALACE_COMBINED_TRANSIT_VERSION: 'palace-combined-transit-v1-preview';

interface TransitContact<S> {
  decadeSymbol: S;
  annualSymbol: S;
  elementRelation: ElementRelation;
  signals: RelationSignal[];
}

export interface PalaceCombinedTransitResult {
  version: typeof PALACE_COMBINED_TRANSIT_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  target: TemporalInstant;
  annualBasis: PalaceAnnualBasis;
  years: {annual: number; decade: number};
  status: 'observed' | 'partial' | 'restricted' | 'before-birth';
  annual: PalaceAnnualTransitResult | null;
  decade: PalaceDecadeTransitResult | null;
  decadeStatus: PalaceDecadeTransitResult['status'] | 'not-requested';
  interactions: {
    left: 'daeun';
    right: 'seun';
    stem: TransitContact<Stem>;
    branch: TransitContact<Branch> & {repeatedBranch: boolean};
    effectsConfirmed: false;
  } | null;
  sources: {annualToDecade: string; annualBoundary: string};
  selectionAuthority: false;
  actualOutcome: null;
  limitations: string[];
}

export function analyzePalaceCombinedTransit(input: {
  policy: typeof PALACE_COMBINED_TRANSIT_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  birth: BirthInput;
  birthBasis: BirthBasis;
  target: TemporalInstant;
  gender?: Gender;
  annualBasis?: PalaceAnnualBasis;
}): PalaceCombinedTransitResult;
