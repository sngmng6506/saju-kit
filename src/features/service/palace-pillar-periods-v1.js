import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';
import {PALACE_STARS_CONVENTION, projectPalaceStarChart} from './palace-stars-v1.js';

export const PALACE_PILLAR_PERIODS_VERSION = 'palace-pillar-periods-v1-preview';

const bases = ['verified-chart', 'provisional-chart'];
const chapterSource = 'https://nangwol.com/post/3126';
const variationSource = 'https://nangwol.com/post/3127';
const periods = [
  {position: 'year', label: '연주운', nominalFromAge: 0, nominalToAge: 16,
    startsNear: false, endsAt: 'approximate-age', source: 'https://nangwol.com/post/3128'},
  {position: 'month', label: '월주운', nominalFromAge: 16, nominalToAge: 32,
    startsNear: true, endsAt: 'approximate-age', source: 'https://nangwol.com/post/3129'},
  {position: 'day', label: '일주운', nominalFromAge: 32, nominalToAge: 48,
    startsNear: true, endsAt: 'approximate-age', source: 'https://nangwol.com/post/3130'},
  {position: 'hour', label: '시주운', nominalFromAge: 48, nominalToAge: null,
    startsNear: true, endsAt: 'later-life', source: 'https://nangwol.com/post/3131'},
];

export function listPalacePillarPeriods() {
  return structuredClone(periods);
}

function validateOptions(input) {
  if (!input || input.policy !== PALACE_PILLAR_PERIODS_VERSION || input.convention !== PALACE_STARS_CONVENTION ||
      input.target !== undefined || input.targets !== undefined) {
    throw new SajuError('palace-pillar-periods-input', '주운 관찰 정책과 팔궁 배속 관례를 지정해 주세요.');
  }
  if (input.age !== undefined && (!Number.isFinite(input.age) || input.age < 0)) {
    throw new SajuError('palace-pillar-periods-age', '나이는 0 이상의 유한한 수로 지정해 주세요.');
  }
}

function projectPeriods(chart, birthBasis, age) {
  const palace = projectPalaceStarChart(chart, birthBasis);
  const phases = periods.map(period => {
    const restricted = palace.status === 'restricted';
    const pillar = restricted ? null : chart.pillars[period.position];
    return {
      ...period, status: restricted ? 'restricted' : pillar ? 'observed' : 'missing-pillar',
      pillar: pillar ? {stem: pillar.stem, branch: pillar.branch, text: pillar.text} : null,
      palaces: palace.palaces.filter(row => row.position === period.position),
    };
  });
  let focus = null;
  if (age !== undefined) {
    // The source writes "around" each cutover. A nominal lookup reports the
    // named phase or, at the named age, both neighboring phases.
    const candidates = phases.filter(phase => age >= phase.nominalFromAge &&
      (phase.nominalToAge === null || age <= phase.nominalToAge));
    focus = {
      age, ageBasis: 'caller-supplied-years',
      status: candidates.length === 2 ? 'approximate-boundary' : 'nominal-range',
      candidates: candidates.map(({position, status}) => ({position, observationStatus: status})),
    };
  }
  return {
    version: PALACE_PILLAR_PERIODS_VERSION, convention: PALACE_STARS_CONVENTION,
    status: palace.status, completeHour: palace.completeHour, hiddenStemsBasis: palace.hiddenStemsBasis,
    sources: {chapter: chapterSource, rangeVariation: variationSource},
    phases, focus, selectionAuthority: false, actualOutcome: null,
    limitations: [
      'nangwol-nominal-age-ranges-only', 'approximate-not-exact-transition',
      'no-age-inference-from-date', 'no-decade-or-annual-luck-composition',
      'no-personality-or-event-inference',
    ],
  };
}

export function analyzePalacePillarPeriods(input) {
  validateOptions(input);
  if (!input.birth || typeof input.birth !== 'object' || Array.isArray(input.birth) || !bases.includes(input.birthBasis)) {
    throw new SajuError('palace-pillar-periods-input', '출생 정보와 원국 확인 상태를 지정해 주세요.');
  }
  return projectPeriods(getSaju(input.birth), input.birthBasis, input.age);
}

export function projectPalacePillarPeriods(result, input) {
  validateOptions(input);
  if (result?.version !== COMPREHENSIVE_CHART_VERSION || !bases.includes(result.birthBasis)) {
    throw new SajuError('palace-pillar-periods-input', '기존 종합 명식 결과가 필요합니다.');
  }
  return projectPeriods({pillars: result.modules?.unified?.chart?.pillars}, result.birthBasis, input.age);
}
