import type {BirthBasis, BirthInput, Position} from './index.js';
import type {KinshipConvention, PALACE_STARS_CONVENTION, PalaceStarDefinition, PalaceStarOccupant} from './service.js';
import type {PalaceAnnualBasis, PalaceAnnualTransitResult} from './palace-annual-transit.js';
import type {PalaceCombinedTransitResult} from './palace-combined-transit.js';
import type {PalaceTransitContactChange, PalaceTransitTimelineChanges, PalaceTransitTimelineResult} from './palace-transit-timeline.js';

export const PALACE_EVIDENCE_VERSION: 'palace-evidence-v1-preview';
export type PalaceEvidenceId = `${Position}-${'stem' | 'branch'}`;

interface PalaceEvidenceBase {
  version: typeof PALACE_EVIDENCE_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  palaceId: PalaceEvidenceId;
  limitations: string[];
  selectionAuthority: false;
  actualOutcome: null;
}

interface PalaceKinshipRoleEvidence {
  role: string;
  sourceRef: unknown;
  condition: unknown;
  observedInChart: boolean | null;
  matchingOccupantIds: string[];
}

export interface NatalPalaceEvidence extends PalaceEvidenceBase {
  scope: 'natal-palace';
  status: 'observed' | 'unavailable' | 'restricted';
  completeHour: boolean;
  position: Position;
  layer: 'stem' | 'branch';
  schoolPalace: Pick<PalaceStarDefinition, 'name' | 'starName' | 'focus' | 'source'> & {
    occupants: PalaceStarOccupant[] | null;
  };
  kinship: {
    scope: 'pillar-position';
    status: 'source-context' | 'convention-required' | 'restricted';
    sources: {sourceId: string; convention: KinshipConvention; positionRoles: string[];
      primary: PalaceKinshipRoleEvidence[]; alternatives: PalaceKinshipRoleEvidence[]}[];
  };
}

type GroupLink = PalaceAnnualTransitResult['groupLinks'][number];
type FrameEvidence = Pick<PalaceCombinedTransitResult, 'target' | 'years' | 'status'>;

interface TransitEvidenceLayer<Status> {
  beforeStatus: Status;
  afterStatus: Status;
  contactStatus: 'changed' | 'unchanged' | 'unavailable';
  contact: PalaceTransitContactChange | null;
  groups:
    | {status: 'compared'; added: GroupLink[]; removed: GroupLink[]}
    | {status: 'not-applicable' | 'unavailable'; added: null; removed: null};
}

export interface PalaceTransitEvidence extends PalaceEvidenceBase {
  scope: 'sampled-palace-change';
  annualBasis: PalaceAnnualBasis;
  before: FrameEvidence;
  after: FrameEvidence;
  annual: TransitEvidenceLayer<PalaceTransitTimelineChanges['annual']['beforeStatus']>;
  decade: TransitEvidenceLayer<PalaceTransitTimelineChanges['decade']['beforeStatus']>;
}

interface PalaceEvidenceOptions {
  policy: typeof PALACE_EVIDENCE_VERSION;
  palaceId: PalaceEvidenceId;
}

export function analyzeNatalPalaceEvidence(input: PalaceEvidenceOptions & {
  birth: BirthInput;
  birthBasis: BirthBasis;
  convention: typeof PALACE_STARS_CONVENTION;
  kinshipConvention?: KinshipConvention;
}): NatalPalaceEvidence;

export function selectPalaceTransitEvidence(timeline: PalaceTransitTimelineResult,
  input: PalaceEvidenceOptions & {transitionIndex: number}): PalaceTransitEvidence;
