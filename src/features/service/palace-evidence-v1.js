import {SajuError} from '../../core/error.js';
import {analyzePalaceExplanation, PALACE_EXPLANATION_VERSION} from './palace-explanation-v1.js';
import {analyzePalaceStars, listPalaceStarDefinitions, PALACE_STARS_VERSION, PALACE_STARS_CONVENTION} from './palace-stars-v1.js';
import {comparePalaceTransitContacts} from './palace-transit-differences.js';
import {PALACE_TRANSIT_TIMELINE_VERSION} from './palace-transit-timeline-v1.js';

export const PALACE_EVIDENCE_VERSION = 'palace-evidence-v1-preview';

function requestedPalace(input) {
  const definition = listPalaceStarDefinitions().find(row => row.id === input?.palaceId);
  if (input?.policy !== PALACE_EVIDENCE_VERSION || !definition) {
    throw new SajuError('palace-evidence-input', '궁성 근거 정책과 조회할 궁 ID를 지정해 주세요.');
  }
  return definition;
}

export function analyzeNatalPalaceEvidence(input) {
  const definition = requestedPalace(input);
  const {birth, birthBasis, convention, kinshipConvention} = input;
  if (convention !== PALACE_STARS_CONVENTION || input.target !== undefined || input.targets !== undefined) {
    throw new SajuError('palace-evidence-input', '원국 조회에는 팔궁 관례와 출생 정보를 지정해 주세요.');
  }
  const stars = analyzePalaceStars({birth, birthBasis, convention, policy: PALACE_STARS_VERSION});
  const palace = stars.palaces.find(row => row.id === definition.id);
  const result = analyzePalaceExplanation({birth, birthBasis, kinshipConvention, policy: PALACE_EXPLANATION_VERSION});
  const position = result.palaceContext.palaces.find(row => row.position === definition.position);
  const occupantIds = new Set(palace?.occupants.map(row => row.id));
  const kinship = result.kinship.sources.flatMap(source => {
    const nearby = position?.kinship.find(row => row.sourceId === source.sourceId);
    const atPosition = rows => rows.filter(row => row.palacePositions.includes(definition.position))
      .map(row => ({role: row.role, sourceRef: row.sourceRef, condition: row.condition, observedInChart: row.observed,
        matchingOccupantIds: (row.actorIds ?? []).filter(id => occupantIds.has(id))}));
    return nearby ? [{
      sourceId: source.sourceId, convention: source.convention, positionRoles: nearby.palaceRoles,
      primary: atPosition(source.primary), alternatives: atPosition(source.alternatives),
    }] : [];
  });
  return structuredClone({
    version: PALACE_EVIDENCE_VERSION, scope: 'natal-palace', convention, palaceId: definition.id,
    status: stars.status === 'restricted' ? 'restricted' : palace?.available ? 'observed' : 'unavailable',
    completeHour: stars.completeHour,
    position: definition.position, layer: definition.layer,
    schoolPalace: {name: definition.name, starName: definition.starName, focus: definition.focus,
      source: definition.source, occupants: palace?.available ? palace.occupants : null},
    kinship: {scope: 'pillar-position', status: result.kinship.kinshipStatus, sources: kinship},
    limitations: [...new Set([...stars.limitations, ...result.kinship.limitations, 'kinship-roles-apply-to-pillar-position'])],
    selectionAuthority: false, actualOutcome: null,
  });
}

const groupKey = group => JSON.stringify([group.type, group.members, group.occurrences]);

function selectTransitComparison(comparison, beforeGroups, afterGroups, palace) {
  const contact = comparison.changes.find(row => row.palaceId === palace.id) ?? null;
  const contactStatus = comparison.status === 'unavailable' ? 'unavailable' : contact?.status ?? 'unchanged';
  const base = {contactStatus, contact, beforeStatus: comparison.beforeStatus, afterStatus: comparison.afterStatus};
  const groupStatus = palace.layer === 'stem' ? 'not-applicable' : contactStatus === 'unavailable' ? 'unavailable' : 'compared';
  if (groupStatus !== 'compared') return {...base, groups: {status: groupStatus, added: null, removed: null}};
  const before = beforeGroups.filter(row => row.palaceIds.includes(palace.id));
  const after = afterGroups.filter(row => row.palaceIds.includes(palace.id));
  const beforeKeys = new Set(before.map(groupKey));
  const afterKeys = new Set(after.map(groupKey));
  return {...base, groups: {status: 'compared',
    added: after.filter(row => !beforeKeys.has(groupKey(row))),
    removed: before.filter(row => !afterKeys.has(groupKey(row))),
  }};
}

export function selectPalaceTransitEvidence(timeline, input) {
  const palace = requestedPalace(input);
  const index = input.transitionIndex;
  if (timeline?.version !== PALACE_TRANSIT_TIMELINE_VERSION || !Number.isInteger(index) ||
      index < 0 || !timeline.transitions?.[index] || !timeline.frames?.[index + 1]) {
    throw new SajuError('palace-evidence-transition', '궁성 타임라인과 유효한 전환 순번을 지정해 주세요.');
  }
  const [before, after] = timeline.frames.slice(index, index + 2);
  const {annual, decade} = timeline.transitions[index].palaceChanges ?? comparePalaceTransitContacts(before, after);
  const decadeGroups = frame => frame.decade?.phases.find(row => row.layer === 'branch')?.groupLinks ?? [];
  return structuredClone({
    version: PALACE_EVIDENCE_VERSION, scope: 'sampled-palace-change', convention: timeline.convention,
    annualBasis: timeline.annualBasis, palaceId: palace.id,
    before: {target: before.target, years: before.years, status: before.status},
    after: {target: after.target, years: after.years, status: after.status},
    annual: selectTransitComparison(annual, before.annual?.groupLinks ?? [], after.annual?.groupLinks ?? [], palace),
    decade: selectTransitComparison(decade, decadeGroups(before), decadeGroups(after), palace),
    limitations: [...new Set([...before.limitations, ...after.limitations,
      'sampled-difference-not-exact-transition', 'group-membership-not-transformation'])],
    selectionAuthority: false, actualOutcome: null,
  });
}
