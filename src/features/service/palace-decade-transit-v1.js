import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {getDaeun} from '../movement-v6/daeun.js';
import {observeTransitLayers} from '../transit/evidence.js';
import {PALACE_STARS_CONVENTION, projectPalaceStarChart} from './palace-stars-v1.js';
import {groupLinksForTransit, linkPalaceTransitContact} from './palace-transit-links.js';

export const PALACE_DECADE_TRANSIT_VERSION = 'palace-decade-transit-v1-preview';

const bases = ['verified-chart', 'provisional-chart'];

function validateOptions(input) {
  if (!input || input.policy !== PALACE_DECADE_TRANSIT_VERSION || input.convention !== PALACE_STARS_CONVENTION ||
      !input.birth || typeof input.birth !== 'object' || Array.isArray(input.birth) || !bases.includes(input.birthBasis) ||
      input.target !== undefined || input.targets !== undefined) {
    throw new SajuError('palace-decade-transit-input', '대운 궁성 관찰 정책, 배속 관례와 출생 정보를 확인해 주세요.');
  }
  if (!['남', '여'].includes(input.gender)) throw new SajuError('gender', '대운 계산 구분을 지정해 주세요.');
  if (!Number.isInteger(input.year) || input.year < 1900 || input.year > 2100) {
    throw new SajuError('year-range', '연도는 1900년부터 2100년까지의 정수여야 합니다.');
  }
}

export function analyzePalaceDecadeTransit(input) {
  validateOptions(input);
  return buildPalaceDecadeTransit(getSaju(input.birth), input);
}

export function buildPalaceDecadeTransit(chart, {birth, birthBasis, gender, year}) {
  const completeHour = chart.pillars.hour !== null;
  const base = {
    version: PALACE_DECADE_TRANSIT_VERSION, convention: PALACE_STARS_CONVENTION,
    year, yearBasis: 'gregorian-year-band', completeHour,
    sources: {
      fiveYearScope: 'https://nangwol.com/post/3137',
      layerPriority: 'https://nangwol.com/post/3138',
      split: 'https://nangwol.com/post/1263',
    },
    selectionAuthority: false, actualOutcome: null,
    limitations: ['movement-v6-gregorian-year-bands', 'nominal-split-not-an-exact-transition',
      'same-layer-priority-only', 'branch-contact-not-individual-hidden-stem-effect',
      'structural-relations-not-outcome-prediction'],
  };
  const unavailable = (status, reason, calculation = null) => ({
    ...base, status, reason, calculation, band: null, phases: [], phaseFocus: null,
  });
  if (year < chart.solar.y) return unavailable('before-birth', 'year-precedes-birth-year');
  if (birthBasis === 'provisional-chart') return unavailable('restricted', 'provisional-chart');
  if (!completeHour) return unavailable('unavailable', 'missing-exact-supported-hour');

  const nativeBirth = {...chart.solar, hh: birth.hh, mm: birth.mm, timezone: birth.timezone ?? 'Asia/Seoul'};
  const {pillars, direction, startAge, startAgeRange, precision, ageSystem} =
    getDaeun({saju: chart, birth: nativeBirth, gender});
  const calculation = {policy: 'movement-minute-v6', direction, startAge, startAgeRange, ageSystem, precision};
  const band = pillars.find(row => row.fromYear <= year && year <= row.toYear);
  if (!band) return unavailable('outside-bands',
    year < pillars[0].fromYear ? 'before-first-band' : 'after-last-band', calculation);

  const palaces = projectPalaceStarChart(chart, birthBasis);
  const native = observeTransitLayers(chart, [{id: 'daeun', pillar: band}], {crossLayerRepetitionOnly: true});
  const [arrival] = native.layers;
  const contacts = new Map(native.pairs.map(row => [row.right, row]));
  const nominalSplitYear = band.fromYear + 5;
  const phases = ['stem', 'branch'].map(layer => ({
    layer,
    nominalFromYear: layer === 'stem' ? band.fromYear : nominalSplitYear,
    nominalThroughYear: layer === 'stem' ? nominalSplitYear - 1 : band.toYear,
    arrival: arrival[layer],
    palaceLinks: palaces.palaces.filter(palace => palace.layer === layer).map(palace =>
      linkPalaceTransitContact(palace, chart.pillars[palace.position], arrival, contacts.get(palace.position), 'decadeSymbol')),
    groupLinks: layer === 'branch' ? groupLinksForTransit(native, 'daeun') : [],
  }));
  const atBoundary = year === nominalSplitYear;
  return {
    ...base, status: 'observed', reason: null, calculation, band, phases,
    phaseFocus: {
      status: atBoundary ? 'approximate-boundary' : 'nominal-year',
      nominalSplitYear, transitionConfirmed: false,
      layers: atBoundary ? ['stem', 'branch'] : [year < nominalSplitYear ? 'stem' : 'branch'],
    },
  };
}
