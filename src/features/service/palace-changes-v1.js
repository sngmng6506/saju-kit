import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {validateNatalPillars} from '../../core/natal.js';
import {branchPairRelations, stemCombination} from '../../core/relations.js';
import {COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';
import {listPalaceStarDefinitions, PALACE_STARS_CONVENTION} from './palace-stars-v1.js';

export const PALACE_CHANGES_VERSION = 'palace-changes-v1-preview';

const stemSource = 'https://nangwol.com/post/3097';
const branchSource = 'https://nangwol.com/post/3098';
const exampleSource = 'https://nangwol.com/post/3099';
const positions = ['year', 'month', 'day', 'hour'];
const bases = ['verified-chart', 'provisional-chart'];
const palaces = listPalaceStarDefinitions();
const rules = [
  {position: 'year', layer: 'stem', baseStar: '편재', additionalStar: '정재', source: stemSource},
  {position: 'month', layer: 'stem', baseStar: '식신', additionalStar: '상관', source: stemSource},
  {position: 'hour', layer: 'stem', baseStar: '편인', additionalStar: '정인', source: stemSource},
  {position: 'year', layer: 'branch', baseStar: '정인', additionalStar: '편인', source: branchSource},
  {position: 'month', layer: 'branch', baseStar: '정관', additionalStar: '편관', source: branchSource},
  // The rule paragraph starts from the day branch. The worked explanation
  // explicitly names the day stem when discussing the hour branch.
  {position: 'hour', layer: 'branch', baseStar: '상관', additionalStar: '식신', source: branchSource,
    competingSource: exampleSource},
];

function requirePolicy(input) {
  if (!input || input.policy !== PALACE_CHANGES_VERSION || input.convention !== PALACE_STARS_CONVENTION ||
      input.target !== undefined || input.targets !== undefined) {
    throw new SajuError('palace-changes-input', '변궁 정책과 팔궁 배속 관례를 지정해 주세요.');
  }
}

function reviewRule(pillars, rule) {
  const palace = palaces.find(row => row.position === rule.position && row.layer === rule.layer);
  const base = {
    palaceId: palace.id, palaceName: palace.name, baseStar: rule.baseStar,
    sourceAdditionalStar: rule.additionalStar, source: rule.source,
    competingSource: rule.competingSource ?? null,
  };
  const anchor = pillars.day[rule.layer];
  const other = pillars[rule.position]?.[rule.layer];
  if (!other) return {...base, status: 'unavailable', reason: 'missing-pillar', evidence: null};
  const signal = rule.layer === 'stem'
    ? stemCombination(anchor, other)
    : branchPairRelations(anchor, other).find(row => row.type === 'branch.clash') ?? null;
  const distance = Math.abs(positions.indexOf(rule.position) - positions.indexOf('day'));
  const evidence = {
    layer: rule.layer, anchorPosition: 'day', otherPosition: rule.position,
    anchor, other, signal, distance, adjacent: distance === 1,
  };
  if (rule.competingSource) {
    return {...base, status: 'unresolved-source', reason: 'hour-clash-reference-inconsistent', evidence};
  }
  return {...base, status: signal ? 'matched' : 'no-match', reason: signal ? null : 'relation-not-observed', evidence};
}

function projectChanges(chart, birthBasis) {
  const pillars = validateNatalPillars(chart);
  const completeHour = pillars.hour !== null;
  const base = {
    version: PALACE_CHANGES_VERSION, convention: PALACE_STARS_CONVENTION,
    completeHour, selectionAuthority: false, actualOutcome: null,
    limitations: ['nangwol-exposition-only', 'candidate-adds-to-original-palace',
      'structural-relation-not-effective-transformation', 'no-personality-or-event-inference'],
  };
  if (birthBasis === 'provisional-chart') return {...base, status: 'restricted', reviews: [], changes: []};
  const reviews = rules.map(rule => reviewRule(pillars, rule));
  const changes = reviews.filter(row => row.status === 'matched').map(row => ({
    palaceId: row.palaceId, palaceName: row.palaceName, baseStar: row.baseStar,
    additionalStar: row.sourceAdditionalStar, source: row.source, evidence: row.evidence, effectConfirmed: null,
  }));
  const status = !completeHour ? 'partial' : changes.length ? 'matched' : 'no-applicable-source-rule';
  return {...base, status, reviews, changes};
}

export function analyzePalaceChanges(input) {
  requirePolicy(input);
  if (!input.birth || typeof input.birth !== 'object' || Array.isArray(input.birth) || !bases.includes(input.birthBasis)) {
    throw new SajuError('palace-changes-input', '출생 정보와 원국 확인 상태를 지정해 주세요.');
  }
  return projectChanges(getSaju(input.birth), input.birthBasis);
}

export function projectPalaceChanges(result, input) {
  requirePolicy(input);
  if (result?.version !== COMPREHENSIVE_CHART_VERSION || !bases.includes(result.birthBasis)) {
    throw new SajuError('palace-changes-input', '기존 종합 명식 결과가 필요합니다.');
  }
  return projectChanges({pillars: result.modules?.unified?.chart?.pillars}, result.birthBasis);
}
