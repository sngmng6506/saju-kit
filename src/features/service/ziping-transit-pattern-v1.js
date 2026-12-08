import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {evaluateTemporalContext, TEMPORAL_CONTEXT_VERSION} from '../transit/temporal-context.js';

export const ZIPING_TRANSIT_PATTERN_VERSION = 'ziping-transit-pattern-v1-preview';

const source = {
  work: '子平真詮', section: '論行運成格變格', url: 'https://www.donglishuzhai.net/chapter/3739.html',
};
const waterGroup = ['신', '자', '진'];

function conditionStatus(premise, observed) {
  if (premise === false) return 'out-of-scope';
  if (premise === null || observed === null) return 'unresolved';
  return observed ? 'observed' : 'not-observed';
}

export function analyzeZipingTransitPattern(input) {
  if (!input || input.policy !== ZIPING_TRANSIT_PATTERN_VERSION || !input.birth ||
      typeof input.birth !== 'object' || Array.isArray(input.birth) ||
      input.targets !== undefined || input.year !== undefined) {
    throw new SajuError('ziping-transit-pattern-input', '행운 성격·변격 정책과 출생 정보, 기준 시점 하나를 지정해 주세요.');
  }
  const {birth, birthBasis, target, gender} = input;
  const chart = getSaju(birth);
  const temporal = evaluateTemporalContext({
    chart, birth: {...chart.solar, hh: birth.hh, mm: birth.mm, timezone: birth.timezone},
    birthBasis, target, gender, policy: TEMPORAL_CONTEXT_VERSION,
  });
  const {status, reason, band} = temporal.daeun;
  const base = {
    version: ZIPING_TRANSIT_PATTERN_VERSION, source: {...source}, target: temporal.calendar.target,
    completeHour: temporal.completeHour, daeun: {status, reason, band},
    selectionAuthority: false, selectedPattern: null, actualPatternChange: null, actualOutcome: null,
    limitations: ['ding-chen-visible-ren-source-case-only', 'daeun-only', 'civil-year-band',
      'visible-jia-is-an-observation-hidden-jia-remains-unresolved',
      'group-membership-is-not-transformation', 'source-case-is-not-an-outcome'],
  };
  if (birthBasis === 'provisional-chart') {
    return {...base, status: 'restricted', natal: null, reviews: null};
  }

  const {day, month} = chart.pillars;
  const present = Object.entries(chart.pillars).filter(([, pillar]) => pillar !== null);
  const visiblePositions = stem => present.filter(([, pillar]) => pillar.stem === stem).map(([position]) => position);
  const renPositions = visiblePositions('임');
  const jiaPositions = visiblePositions('갑');
  const hiddenJiaPositions = present.filter(([, pillar]) => getHiddenStems(pillar.branch).some(row => row.stem === '갑'))
    .map(([position]) => position);
  const natalMatch = day.stem !== '정' || month.branch !== '진' ? false :
    renPositions.length ? true : temporal.completeHour ? false : null;
  const natal = {dayStem: day.stem, monthBranch: month.branch, renPositions, jiaPositions, hiddenJiaPositions, matchesSourceCase: natalMatch};

  const occurrences = present.filter(([, pillar]) => waterGroup.includes(pillar.branch))
    .map(([position, pillar]) => ({position, branch: pillar.branch}));
  const unobservedBefore = waterGroup.filter(branch => !occurrences.some(row => row.branch === branch));
  const unobservedAfter = band ? unobservedBefore.filter(branch => branch !== band.branch) : null;
  const completesGroup = band ? unobservedBefore.length > 0 && unobservedAfter.length === 0 : null;
  const hasWu = band ? band.stem === '무' : null;
  const hasJiaCounterevidence = hasWu === true ? jiaPositions.length ? true :
    hiddenJiaPositions.length || !temporal.completeHour ? null : false : hasWu;

  return {
    ...base,
    status: natalMatch === false ? 'out-of-scope' : natalMatch === null || !band ? 'partial' : 'diagnostic',
    natal,
    reviews: {
      formation: {
        status: conditionStatus(natalMatch, completesGroup),
        rule: 'water-group-completed-by-daeun',
        evidence: {members: [...waterGroup], natalOccurrences: occurrences, decadeBranch: band?.branch ?? null,
          unobservedBefore, unobservedAfter},
      },
      change: {
        status: conditionStatus(natalMatch, hasWu),
        rule: 'wu-hurting-officer-arrives',
        evidence: {decadeStem: band?.stem ?? null},
      },
      counterevidence: {
        status: conditionStatus(natalMatch, hasJiaCounterevidence),
        rule: 'natal-jia-with-arriving-wu',
        evidence: {decadeStem: band?.stem ?? null, jiaPositions, hiddenJiaPositions},
      },
    },
  };
}
