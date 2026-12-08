import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {getTemporalPillars} from '../../core/temporal-calendar.js';
import {buildPalaceCombinedTransit} from './palace-combined-transit-v1.js';
import {PALACE_STARS_CONVENTION} from './palace-stars-v1.js';
import {comparePalaceTransitContacts} from './palace-transit-differences.js';
import {getPalaceAnnualBasis, palaceBirthLowerBound, palaceInstantKey} from './palace-transit-calendar.js';

export const PALACE_TRANSIT_TIMELINE_VERSION = 'palace-transit-timeline-v1-preview';

const bases = ['verified-chart', 'provisional-chart'];

function compareFrames(before, after, includePalaceChanges) {
  const beforeBand = before.decade?.band;
  const afterBand = after.decade?.band;
  const beforeLayers = before.decade?.phaseFocus?.layers;
  const afterLayers = after.decade?.phaseFocus?.layers;
  return {
    from: before.target,
    to: after.target,
    annualYearChanged: before.years.annual !== after.years.annual,
    decadeStatusChanged: before.decadeStatus !== after.decadeStatus,
    decadeBandChanged: beforeBand && afterBand ? beforeBand.fromYear !== afterBand.fromYear : null,
    decadePhaseChanged: beforeLayers && afterLayers ? beforeLayers.join() !== afterLayers.join() : null,
    ...(includePalaceChanges ? {palaceChanges: comparePalaceTransitContacts(before, after)} : {}),
  };
}

export function analyzePalaceTransitTimeline(input) {
  if (!input || input.policy !== PALACE_TRANSIT_TIMELINE_VERSION || input.convention !== PALACE_STARS_CONVENTION ||
      !input.birth || typeof input.birth !== 'object' || Array.isArray(input.birth) || !bases.includes(input.birthBasis) ||
      !Array.isArray(input.targets) || input.targets.length < 1 || input.targets.length > 120 ||
      (input.includePalaceChanges !== undefined && typeof input.includePalaceChanges !== 'boolean') ||
      input.target !== undefined || input.year !== undefined) {
    throw new SajuError('palace-transit-timeline-input', '궁성 타임라인 정책, 출생 정보와 1~120개의 기준 시점을 지정해 주세요.');
  }
  const {birth, birthBasis, gender, targets, includePalaceChanges} = input;
  if (gender != null && !['남', '여'].includes(gender)) throw new SajuError('gender', '대운 계산 구분이 올바르지 않습니다.');

  const annualBasis = getPalaceAnnualBasis(input);
  const calendars = Array.from(targets, target => getTemporalPillars(target));
  if (calendars.some(({target}, i) => i > 0 && palaceInstantKey(target) <= palaceInstantKey(calendars[i - 1].target))) {
    throw new SajuError('palace-transit-timeline-order', '기준 시점을 중복 없이 시간순으로 지정해 주세요.');
  }

  const chart = getSaju(birth);
  const birthFrom = palaceBirthLowerBound(chart, birth);
  const frames = calendars.map(calendar => buildPalaceCombinedTransit(chart, calendar,
    {birth, birthBasis, gender, annualBasis, birthFrom}));
  return {
    version: PALACE_TRANSIT_TIMELINE_VERSION,
    convention: PALACE_STARS_CONVENTION,
    scope: 'sampled-observations',
    annualBasis,
    frames,
    transitions: frames.slice(1).map((frame, i) => compareFrames(frames[i], frame, includePalaceChanges)),
    selectionAuthority: false,
    actualOutcome: null,
  };
}
