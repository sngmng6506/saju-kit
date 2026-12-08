import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {analyzeNatalStructure, validateNatalPillars} from '../../core/natal.js';
import {observeNatalRelations} from '../../core/natal-relations.js';
import {COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';

export const GEUNMYOHWASIL_VERSION = 'geunmyohwasil-v1-preview';
export const GEUNMYOHWASIL_TEACHING_AGE_SCHEME = 'illustrative-15-year';

const classicalSource = 'https://cialloshushu.com/hant/library/SK1610/3.html';
const teachingSource = 'https://www.ili.or.kr/upfiledata/Board/%EB%AA%85%EB%A6%AC%EC%8B%AC%EB%A6%AC%EC%83%81%EB%8B%B4%EC%82%AC_%EC%9D%B4%EC%98%81%EC%84%A0_%EA%B5%90%EC%95%88%EB%AA%A8%EC%9D%8C%5B1%5D.pdf#page=17';
const bases = ['verified-chart', 'provisional-chart'];
const positions = [
  {position: 'year', symbol: 'root', hanja: '根', label: '뿌리'},
  {position: 'month', symbol: 'sprout', hanja: '苗', label: '싹'},
  {position: 'day', symbol: 'flower', hanja: '花', label: '꽃'},
  {position: 'hour', symbol: 'fruit', hanja: '實', label: '열매'},
];
const ranges = [
  {position: 'year', fromAge: 1, throughAge: 15},
  {position: 'month', fromAge: 15, throughAge: 30},
  {position: 'day', fromAge: 30, throughAge: 45},
  {position: 'hour', fromAge: 45, throughAge: 60},
];

function validateOptions(input) {
  if (!input || input.policy !== GEUNMYOHWASIL_VERSION || input.target !== undefined || input.targets !== undefined) {
    throw new SajuError('geunmyohwasil-input', '근묘화실 관찰 정책을 지정해 주세요.');
  }
  if ((input.ageScheme !== undefined && input.ageScheme !== GEUNMYOHWASIL_TEACHING_AGE_SCHEME) ||
      (input.age !== undefined && input.ageScheme === undefined)) {
    throw new SajuError('geunmyohwasil-age-scheme', '나이 구간을 조회할 교안 기준을 명시해 주세요.');
  }
  if (input.age !== undefined && (!Number.isFinite(input.age) || input.age < 0)) {
    throw new SajuError('geunmyohwasil-age', '나이는 0 이상의 유한한 수로 지정해 주세요.');
  }
}

function projectAge(input, stages) {
  if (input.ageScheme === undefined) return null;
  const {age} = input;
  let focus = null;
  if (age !== undefined) {
    // The printed table lists both ranges at 15, 30, and 45.
    const candidates = ranges.filter(range => age >= range.fromAge && age <= range.throughAge)
      .map(({position}) => ({position, observationStatus: stages.find(stage => stage.position === position).status}));
    focus = {
      age, ageBasis: 'caller-supplied-years',
      status: candidates.length === 2 ? 'overlapping-source-boundary' :
        candidates.length === 1 ? 'within-source-range' : 'outside-source-range',
      candidates,
    };
  }
  return {scheme: input.ageScheme, source: teachingSource, ranges: ranges.map(range => ({...range})), focus};
}

function projectStructure(chart, birthBasis, input) {
  const pillars = validateNatalPillars(chart);
  const completeHour = pillars.hour !== null;
  const restricted = birthBasis === 'provisional-chart';
  const structure = restricted ? null : analyzeNatalStructure({saju: chart});
  const relations = restricted ? null : observeNatalRelations(pillars);
  const stages = positions.map(stage => {
    const observed = restricted ? null : pillars[stage.position];
    return {
      ...stage, status: restricted ? 'restricted' : observed ? 'observed' : 'missing-pillar',
      pillar: observed ? {stem: observed.stem, branch: observed.branch, text: observed.text} : null,
      structure: structure?.pillars[stage.position] ?? null,
    };
  });
  // The classical analogy names these two links. The relation values are
  // observations from the natal engine, with no new causal interpretation.
  const links = [
    {from: 'year', to: 'month', symbols: ['root', 'sprout']},
    {from: 'day', to: 'hour', symbols: ['flower', 'fruit']},
  ].map(link => {
    const relation = relations?.pairs.find(pair => pair.left === link.from && pair.right === link.to) ?? null;
    return {...link, status: restricted ? 'restricted' : relation ? 'observed' : 'missing-pillar', relation};
  });
  return {
    version: GEUNMYOHWASIL_VERSION, source: {work: '삼명통회', section: '논둔월시', url: classicalSource},
    status: restricted ? 'restricted' : completeHour ? 'observed' : 'partial',
    completeHour, stages, links, ageView: projectAge(input, stages),
    selectionAuthority: false, actualOutcome: null,
    limitations: ['classical-metaphor-and-native-observations', 'age-table-is-source-specific-and-opt-in',
      'no-inferred-age-or-exact-transition', 'no-outcome-or-life-stage-prediction'],
  };
}

export function analyzeGeunmyohwasil(input) {
  validateOptions(input);
  if (!input.birth || typeof input.birth !== 'object' || Array.isArray(input.birth) || !bases.includes(input.birthBasis)) {
    throw new SajuError('geunmyohwasil-input', '출생 정보와 원국 확인 상태를 지정해 주세요.');
  }
  return projectStructure(getSaju(input.birth), input.birthBasis, input);
}

export function projectGeunmyohwasil(result, input) {
  validateOptions(input);
  if (result?.version !== COMPREHENSIVE_CHART_VERSION || !bases.includes(result.birthBasis)) {
    throw new SajuError('geunmyohwasil-input', '기존 종합 명식 결과가 필요합니다.');
  }
  return projectStructure({pillars: result.modules?.unified?.chart?.pillars}, result.birthBasis, input);
}
