import type {BirthBasis, BirthInput} from './index.js';
import type {ComprehensiveChartResult, PALACE_STARS_CONVENTION, PalaceStarOccupant} from './service.js';

export const PALACE_ENTRY_VERSION: 'palace-entry-v1-preview';

export type PalaceEntrySituationId =
  | 'want-to-win' | 'served-a-feast' | 'want-to-share' | 'with-mother'
  | 'reflect-on-mistake' | 'handle-an-object' | 'persevere-toward-goal' | 'feel-solitary';

export interface PalaceEntrySituation {
  id: PalaceEntrySituationId;
  label: string;
  star: string;
  palaceId: string;
  source: string;
}

export function listPalaceEntrySituations(): PalaceEntrySituation[];

export type PalaceEntryOptions = {
  policy: typeof PALACE_ENTRY_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  actorId?: string;
} & (
  | {situationId: PalaceEntrySituationId; palaceId?: never}
  | {palaceId: string; situationId?: never}
);

type PalaceEntryOccupant = Pick<PalaceStarOccupant,
  'id' | 'stem' | 'hiddenRole' | 'schoolTenGod' | 'canonicalTenGod'>;

interface PalaceEntryPlace {
  palaceId: string;
  available: boolean;
  occupants: PalaceEntryOccupant[];
}

export interface PalaceEntryResult {
  version: typeof PALACE_ENTRY_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  status: 'observed' | 'unresolved' | 'unavailable' | 'restricted';
  completeHour: boolean;
  hiddenStemsBasis: string;
  selectionAuthority: false;
  actualOutcome: null;
  sources: {entry: string; transfer: string; jump: string};
  entry: PalaceEntryPlace & {
    basis: 'source-situation' | 'caller-selected-palace';
    situation: PalaceEntrySituation | null;
    actor: PalaceEntryOccupant | null;
  };
  transfer: (PalaceEntryPlace & {basis: 'same-pillar-opposite-layer'}) | null;
  jump: (PalaceEntryPlace & {
    basis: 'entry-occupant-school-ten-god'; star: string; samePalace: boolean;
  }) | null;
  unresolvedReason: 'provisional-chart' | 'entry-palace-unavailable' | 'branch-occupant-selection-required' | null;
  limitations: string[];
}

export function analyzePalaceEntry(input: PalaceEntryOptions & {
  birth: BirthInput;
  birthBasis: BirthBasis;
}): PalaceEntryResult;

export function projectPalaceEntry(result: ComprehensiveChartResult, input: PalaceEntryOptions): PalaceEntryResult;
