import type {BirthBasis, BirthInput, Pillar, Position} from './index.js';
import type {ComprehensiveChartResult, PALACE_STARS_CONVENTION} from './service.js';

export const PALACE_ROTATIONS_VERSION: 'palace-rotations-v1-preview';

export interface PalaceRotationOptions {
  policy: typeof PALACE_ROTATIONS_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
}

type RotationKind = 'same' | 'spiral';
type RotationGrade = 1 | 2 | 3 | 4;

interface RotationDirections {
  kind: RotationKind;
  grade: RotationGrade;
  stemSteps: number;
  branchSteps: number;
}

interface RotationPair extends RotationDirections {
  leftPosition: Position;
  rightPosition: Position;
  left: string;
  right: string;
}

interface RotationTableRow extends RotationDirections {
  id: string;
  left: string;
  right: string;
  source: string;
}

interface RotationSourceExample {
  id: string;
  kind: RotationKind;
  grade: RotationGrade;
  pairs: RotationPair[];
  status: 'unresolved-grade' | 'one-pair-signature' | 'multiple-pair-signatures';
  source: string;
}

export interface PalaceRotationSources {
  tableRows: RotationTableRow[];
  examples: (RotationSourceExample & {pillars: Record<Position, Pillar>})[];
}

export interface PalaceRotationsResult {
  version: typeof PALACE_ROTATIONS_VERSION;
  convention: typeof PALACE_STARS_CONVENTION;
  completeHour: boolean;
  selectionAuthority: false;
  actualOutcome: null;
  limitations: string[];
  status: 'matched' | 'no-match' | 'unresolved' | 'partial' | 'restricted';
  matches: (RotationPair & {
    references: {kind: 'printed-pair' | 'unique-pair-in-printed-example'; id: string; source: string}[];
  })[];
  unresolvedPairs: (RotationPair & {reason: 'pair-not-attested-in-reviewed-tables-or-unambiguous-example'})[];
  sourceExamples: RotationSourceExample[];
}

export function listPalaceRotationSources(): PalaceRotationSources;
export function analyzePalaceRotations(input: PalaceRotationOptions & {
  birth: BirthInput;
  birthBasis: BirthBasis;
}): PalaceRotationsResult;
export function projectPalaceRotations(result: ComprehensiveChartResult, input: PalaceRotationOptions): PalaceRotationsResult;
