import {SajuError} from '../../core/error.js';
import {
  analyzePalaceStars, listPalaceStarDefinitions, projectPalaceStars,
  PALACE_STARS_CONVENTION, PALACE_STARS_VERSION,
} from './palace-stars-v1.js';

export const PALACE_ENTRY_VERSION = 'palace-entry-v1-preview';

const ENTRY_SOURCE = 'https://nangwol.com/post/3092';
const SITUATION_SOURCE = 'https://nangwol.com/post/3089';
const TRANSFER_SOURCE = 'https://nangwol.com/post/3093';
const JUMP_SOURCE = 'https://nangwol.com/post/3094';
const APPROACH_SOURCE = 'https://nangwol.com/post/3095';

const definitions = listPalaceStarDefinitions();
const situations = [
  ['want-to-win', '상대를 이기고 싶은 마음', '상관', SITUATION_SOURCE],
  ['served-a-feast', '푸짐한 만찬을 대접받는 상황', '정재', SITUATION_SOURCE],
  ['want-to-share', '가진 것을 기꺼이 나누고 싶은 마음', '식신', SITUATION_SOURCE],
  ['with-mother', '어머니와 함께 있는 상황', '정인', SITUATION_SOURCE],
  ['reflect-on-mistake', '자신의 잘못을 돌아보는 상황', '정관', SITUATION_SOURCE],
  ['handle-an-object', '물건을 다루고 조작하는 상황', '편재', SITUATION_SOURCE],
  ['persevere-toward-goal', '목표를 이루기 위해 인내하려는 마음', '편관', SITUATION_SOURCE],
  ['feel-solitary', '고독감을 느끼는 상황', '편인', APPROACH_SOURCE],
].map(([id, label, star, source]) => ({
  id, label, star, source, palaceId: definitions.find(palace => palace.palaceStars.includes(star)).id,
}));

export function listPalaceEntrySituations() {
  return structuredClone(situations);
}

function readRequest(input) {
  if (!input || input.policy !== PALACE_ENTRY_VERSION || input.convention !== PALACE_STARS_CONVENTION ||
      input.target !== undefined || input.targets !== undefined ||
      (input.actorId !== undefined && (typeof input.actorId !== 'string' || input.actorId.length === 0))) {
    throw new SajuError('palace-entry-input', '궁성 이동 정책, 관례 및 진입 조건을 확인해 주세요.');
  }
  const hasSituation = input.situationId !== undefined;
  const hasPalace = input.palaceId !== undefined;
  if (hasSituation === hasPalace) {
    throw new SajuError('palace-entry-input', '출처에 있는 상황과 직접 지정할 궁 중 하나만 선택해 주세요.');
  }
  if (hasSituation) {
    const situation = situations.find(row => row.id === input.situationId);
    if (!situation) throw new SajuError('palace-entry-situation', '지원되는 출처 상황을 선택해 주세요.');
    return {palaceId: situation.palaceId, basis: 'source-situation', situation: {...situation}};
  }
  if (!definitions.some(palace => palace.id === input.palaceId)) {
    throw new SajuError('palace-entry-palace', '팔궁에 있는 궁을 지정해 주세요.');
  }
  return {palaceId: input.palaceId, basis: 'caller-selected-palace', situation: null};
}

function describePalace(palace) {
  return {
    palaceId: palace.id,
    available: palace.available,
    occupants: palace.occupants.map(({id, stem, hiddenRole, schoolTenGod, canonicalTenGod}) => ({
      id, stem, hiddenRole, schoolTenGod, canonicalTenGod,
    })),
  };
}

function buildEntry(palaceResult, request, actorId) {
  const base = {
    version: PALACE_ENTRY_VERSION, convention: PALACE_STARS_CONVENTION,
    completeHour: palaceResult.completeHour, hiddenStemsBasis: palaceResult.hiddenStemsBasis,
    selectionAuthority: false, actualOutcome: null,
    sources: {entry: ENTRY_SOURCE, transfer: TRANSFER_SOURCE, jump: JUMP_SOURCE},
    limitations: [
      'nangwol-exposition-of-ha-not-original-edition',
      'situation-explicit-not-inferred',
      'transfer-and-jump-are-separate-conditional-paths',
      'hidden-stems-from-native-calendar-convention',
      'no-automatic-transition-or-psychological-outcome',
    ],
  };
  const entry = palaceResult.palaces.find(palace => palace.id === request.palaceId);
  if (!entry?.available) {
    return {
      ...base, status: palaceResult.status === 'restricted' ? 'restricted' : 'unavailable',
      entry: {...request, available: false, occupants: [], actor: null},
      transfer: null, jump: null,
      unresolvedReason: palaceResult.status === 'restricted' ? 'provisional-chart' : 'entry-palace-unavailable',
    };
  }
  const explicit = entry.occupants.find(actor => actor.id === actorId);
  if (actorId !== undefined && !explicit) {
    throw new SajuError('palace-entry-actor', '선택한 궁에서 관찰된 성분을 지정해 주세요.');
  }
  // The source examples offer several hidden stems in a branch. A native
  // principal stem does not establish which one a situation would follow.
  const actor = explicit ?? (entry.layer === 'stem' ? entry.occupants[0] : null);
  const samePillar = palaceResult.palaces.find(row => row.position === entry.position && row.layer !== entry.layer);
  const matchingPalace = actor
    ? palaceResult.palaces.find(row => row.palaceStars.includes(actor.schoolTenGod))
    : null;
  const entryPalace = describePalace(entry);
  return {
    ...base, status: actor ? 'observed' : 'unresolved',
    entry: {...request, ...entryPalace, actor: actor ? entryPalace.occupants.find(row => row.id === actor.id) : null},
    transfer: {...describePalace(samePillar), basis: 'same-pillar-opposite-layer'},
    jump: matchingPalace ? {
      ...describePalace(matchingPalace), basis: 'entry-occupant-school-ten-god',
      star: actor.schoolTenGod, samePalace: matchingPalace.id === entry.id,
    } : null,
    unresolvedReason: actor ? null : 'branch-occupant-selection-required',
  };
}

export function analyzePalaceEntry(input) {
  const request = readRequest(input);
  const palaces = analyzePalaceStars({
    birth: input.birth, birthBasis: input.birthBasis, policy: PALACE_STARS_VERSION, convention: input.convention,
  });
  return buildEntry(palaces, request, input.actorId);
}

export function projectPalaceEntry(result, input) {
  const request = readRequest(input);
  const palaces = projectPalaceStars(result, {policy: PALACE_STARS_VERSION, convention: input.convention});
  return buildEntry(palaces, request, input.actorId);
}
