import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {reviewZipingTransitConditions} from '../pattern/ziping-transit-conditions.js';
import {evaluateTemporalContext, TEMPORAL_CONTEXT_VERSION} from '../transit/temporal-context.js';

export const ZIPING_TRANSIT_PATTERN_VERSION = 'ziping-transit-pattern-v1-preview';

const source = {
  work: '子平真詮', section: '論行運成格變格', url: 'https://www.donglishuzhai.net/chapter/3739.html',
};
const waterGroup = ['신', '자', '진'];
const woodGroup = ['해', '묘', '미'];

function conditionStatus(premise, observed) {
  if (premise === false) return 'out-of-scope';
  if (premise === null || observed === null) return 'unresolved';
  return observed ? 'observed' : 'not-observed';
}

function groupEvidence(pillars, members, band) {
  const natalOccurrences = pillars.filter(([, pillar]) => members.includes(pillar.branch))
    .map(([position, pillar]) => ({position, branch: pillar.branch}));
  const unobservedBefore = members.filter(branch => !natalOccurrences.some(row => row.branch === branch));
  const unobservedAfter = band ? unobservedBefore.filter(branch => branch !== band.branch) : null;
  return {members: [...members], natalOccurrences, decadeBranch: band?.branch ?? null, unobservedBefore, unobservedAfter};
}

function completedByDecade(group) {
  if (!group.unobservedAfter) return null;
  return group.unobservedBefore.length > 0 && group.unobservedAfter.length === 0;
}

function sourcePremise(day, month, visible, completeHour) {
  if (!day || !month) return false;
  return visible.length ? true : completeHour ? false : null;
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
  return projectZipingTransitPattern(chart, temporal, birthBasis);
}

// Request-owned temporal context; do not recalculate the nominal year band.
export function projectZipingTransitPattern(chart, temporal, birthBasis) {
  const {status, reason, band} = temporal.daeun;
  const base = {
    version: ZIPING_TRANSIT_PATTERN_VERSION, source: {...source}, target: temporal.calendar.target,
    completeHour: temporal.completeHour, daeun: {status, reason, band},
    selectionAuthority: false, selectedPattern: null, actualPatternChange: null, actualOutcome: null,
    limitations: ['source-case-reviews-limited-to-ding-chen-ren-and-ren-hai-ji', 'daeun-only', temporal.version==='temporal-context-v2'?'calendar-month-transition-convention-not-empirical':'civil-year-band',
      'visible-jia-is-an-observation-hidden-jia-remains-unresolved',
      'one-visible-metal-or-hidden-metal-keeps-jianlu-exception-unresolved',
      'group-membership-is-not-transformation', 'source-case-is-not-an-outcome'],
  };
  if (birthBasis === 'provisional-chart') {
    return {...base, status: 'restricted', sourceCase: null, natal: null, reviews: null, jianlu: null, conditionReview: null};
  }

  const {day, month} = chart.pillars;
  const present = Object.entries(chart.pillars).filter(([, pillar]) => pillar !== null);
  const visiblePositions = stem => present.filter(([, pillar]) => pillar.stem === stem).map(([position]) => position);
  const hiddenPositions = stem => present.filter(([, pillar]) => getHiddenStems(pillar.branch).some(row => row.stem === stem))
    .map(([position]) => position);
  const renPositions = visiblePositions('임');
  const jiaPositions = visiblePositions('갑');
  const hiddenJiaPositions = hiddenPositions('갑');
  const natalMatch = sourcePremise(day.stem === '정', month.branch === '진', renPositions, temporal.completeHour);
  const natal = {dayStem: day.stem, monthBranch: month.branch, renPositions, jiaPositions, hiddenJiaPositions, matchesSourceCase: natalMatch};

  const water = groupEvidence(present, waterGroup, band);
  const hasWu = band ? band.stem === '무' : null;
  const hasJiaCounterevidence = hasWu === true ? jiaPositions.length ? true :
    hiddenJiaPositions.length || !temporal.completeHour ? null : false : hasWu;

  const jiPositions = visiblePositions('기');
  const jianluMatch = sourcePremise(day.stem === '임', month.branch === '해', jiPositions, temporal.completeHour);
  const wood = groupEvidence(present, woodGroup, band);
  const completesWood = completedByDecade(wood);
  const metals = ['경', '신'].map(stem => ({stem, visiblePositions: visiblePositions(stem), hiddenPositions: hiddenPositions(stem)}));
  const bothMetalsVisible = metals.every(row => row.visiblePositions.length > 0);
  const metalClue = metals.some(row => row.visiblePositions.length || row.hiddenPositions.length);
  const hasMetalCounterevidence = completesWood === true ? bothMetalsVisible ? true :
    metalClue || !temporal.completeHour ? null : false : completesWood;
  const sourceCase = natalMatch ? 'ding-chen-ren' : jianluMatch ? 'ren-hai-ji' : null;

  return {
    ...base,
    conditionReview: reviewZipingTransitConditions(chart, band, temporal.completeHour),
    sourceCase,
    status: natalMatch === false && jianluMatch === false ? 'out-of-scope' :
      !sourceCase || !band ? 'partial' : 'diagnostic',
    natal,
    reviews: {
      formation: {
        status: conditionStatus(natalMatch, completedByDecade(water)),
        rule: 'water-group-completed-by-daeun',
        evidence: water,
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
    jianlu: {
      natal: {dayStem: day.stem, monthBranch: month.branch, jiPositions, matchesSourceCase: jianluMatch},
      reviews: {
        change: {status: conditionStatus(jianluMatch, completesWood), rule: 'wood-group-completed-by-daeun', evidence: wood},
        counterevidence: {
          status: conditionStatus(jianluMatch, hasMetalCounterevidence),
          rule: 'natal-geng-xin-with-wood-group',
          evidence: {metals, exceptionConfirmed: null},
        },
      },
    },
  };
}
