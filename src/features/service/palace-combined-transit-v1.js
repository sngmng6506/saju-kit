import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {getTemporalPillars} from '../../core/temporal-calendar.js';
import {observeTransitLayers} from '../transit/evidence.js';
import {buildPalaceAnnualTransit} from './palace-annual-transit-v1.js';
import {buildPalaceDecadeTransit} from './palace-decade-transit-v1.js';
import {PALACE_STARS_CONVENTION} from './palace-stars-v1.js';
import {annualPalaceCalendar, getPalaceAnnualBasis, palaceBirthLowerBound, palaceInstantKey} from './palace-transit-calendar.js';

export const PALACE_COMBINED_TRANSIT_VERSION = 'palace-combined-transit-v1-preview';
const bases = ['verified-chart', 'provisional-chart'];

export function analyzePalaceCombinedTransit(input) {
  if (!input || input.policy !== PALACE_COMBINED_TRANSIT_VERSION || input.convention !== PALACE_STARS_CONVENTION ||
      !input.birth || typeof input.birth !== 'object' || Array.isArray(input.birth) || !bases.includes(input.birthBasis) ||
      input.year !== undefined || input.targets !== undefined) {
    throw new SajuError('palace-combined-transit-input', '통합 운 관찰 정책, 출생 정보와 하나의 기준 시점을 지정해 주세요.');
  }
  const {birth, birthBasis, gender, target} = input;
  if (gender != null && !['남', '여'].includes(gender)) throw new SajuError('gender', '대운 계산 구분이 올바르지 않습니다.');

  const annualBasis = getPalaceAnnualBasis(input);
  const calendar = getTemporalPillars(target);
  const chart = getSaju(birth);
  return buildPalaceCombinedTransit(chart, calendar, {birth, birthBasis, gender, annualBasis,
    birthFrom: palaceBirthLowerBound(chart, birth)});
}

export function buildPalaceCombinedTransit(chart, calendar, {birth, birthBasis, gender, annualBasis, birthFrom}) {
  const {y} = calendar.target;
  const seun = annualPalaceCalendar(calendar, annualBasis);
  const base = {
    version: PALACE_COMBINED_TRANSIT_VERSION, convention: PALACE_STARS_CONVENTION,
    target: calendar.target, annualBasis, years: {annual: seun.year, decade: y},
    sources: {annualToDecade: 'https://nangwol.com/post/3139', annualBoundary: 'https://nangwol.com/post/3142'},
    selectionAuthority: false, actualOutcome: null,
    limitations: ['annual-year-follows-' + annualBasis, 'decade-year-follows-native-gregorian-band',
      birth.hh != null ? 'birth-minute-lower-bound' : 'birth-date-only-lower-bound', 'structural-relations-not-outcome-prediction'],
  };
  if (palaceInstantKey(calendar.target) < palaceInstantKey(birthFrom)) {
    return {...base, status: 'before-birth', annual: null, decade: null,
      decadeStatus: 'before-birth', interactions: null};
  }

  const annual = buildPalaceAnnualTransit(chart, birthBasis, seun, annualBasis, birthFrom, birth.hh != null);
  const decade = gender == null ? null : buildPalaceDecadeTransit(chart, {birth, birthBasis, gender, year: y});
  let interactions = null;
  if (decade?.band && annual.arrival) {
    const native = observeTransitLayers(chart, [
      {id: 'daeun', pillar: decade.band}, {id: 'seun', pillar: seun.pillar},
    ], {crossLayerRepetitionOnly: true});
    const pair = native.pairs.find(row => row.left === 'daeun' && row.right === 'seun');
    interactions = {
      left: 'daeun', right: 'seun',
      stem: {decadeSymbol: decade.band.stem, annualSymbol: seun.pillar.stem,
        elementRelation: pair.stemRelation, signals: pair.stemCombination ? [pair.stemCombination] : []},
      branch: {decadeSymbol: decade.band.branch, annualSymbol: seun.pillar.branch,
        elementRelation: pair.branchRelation, signals: pair.branchSignals, repeatedBranch: pair.repeatedBranch},
      effectsConfirmed: false,
    };
  }

  const status = annual.status === 'restricted' ? 'restricted' :
    annual.status === 'observed' && (!decade || decade.status === 'observed') ? 'observed' : 'partial';
  return {...base, status, annual, decade, decadeStatus: decade?.status ?? 'not-requested', interactions};
}
