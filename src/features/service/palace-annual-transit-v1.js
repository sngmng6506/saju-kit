import {dateKey, getSaju, instantKey, solarTermInstant} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {getSeun} from '../../core/year-signals.js';
import {observeTransitLayers} from '../transit/evidence.js';
import {groupLinksForTransit, linkPalaceTransitContact} from './palace-transit-links.js';
import {PALACE_STARS_CONVENTION, projectPalaceStarChart} from './palace-stars-v1.js';

export const PALACE_ANNUAL_TRANSIT_VERSION = 'palace-annual-transit-v1-preview';

const bases = ['verified-chart', 'provisional-chart'];
const timeBasis = 'UTC+09:00';
const date = value => dateKey(value.y, value.m, value.d);

export function analyzePalaceAnnualTransit(input) {
  if (!input || input.policy !== PALACE_ANNUAL_TRANSIT_VERSION || input.convention !== PALACE_STARS_CONVENTION ||
      !input.birth || typeof input.birth !== 'object' || Array.isArray(input.birth) || !bases.includes(input.birthBasis) ||
      input.target !== undefined || input.targets !== undefined) {
    throw new SajuError('palace-annual-transit-input', '세운 궁성 관찰 정책, 배속 관례와 출생 정보를 확인해 주세요.');
  }

  const {year, birth, birthBasis} = input;
  const annual = getSeun(year);
  const {y, m, d, hh, mm} = solarTermInstant(year + 1, 2);
  const endsBefore = {y, m, d, hh, mm};
  return buildPalaceAnnualTransit(getSaju(birth), birthBasis, {...annual, endsBefore});
}

export function buildPalaceAnnualTransit(chart, birthBasis, calendar) {
  const {endsBefore} = calendar;
  const palaces = projectPalaceStarChart(chart, birthBasis);
  const base = {
    version: PALACE_ANNUAL_TRANSIT_VERSION, convention: PALACE_STARS_CONVENTION, timeBasis,
    calendar, completeHour: palaces.completeHour,
    sources: {annual: 'https://nangwol.com/post/3141', application: 'https://nangwol.com/post/3143'},
    selectionAuthority: false, actualOutcome: null,
    limitations: ['ipchun-annual-boundary', 'annual-stem-and-branch-observed-together',
      'birth-date-only-lower-bound', 'branch-contact-not-individual-hidden-stem-effect',
      'structural-relations-not-outcome-prediction'],
  };
  const birthDay = {...chart.solar, hh: 0, mm: 0};
  const endKey = instantKey(endsBefore.y, endsBefore.m, endsBefore.d, endsBefore.hh, endsBefore.mm);
  const beforeBirth = endKey <= instantKey(birthDay.y, birthDay.m, birthDay.d, 0, 0);
  if (beforeBirth || birthBasis === 'provisional-chart') {
    return {
      ...base, status: beforeBirth ? 'before-birth' : 'restricted',
      observationsFrom: null, arrival: null, palaceLinks: [], groupLinks: [],
    };
  }

  const native = observeTransitLayers(chart, [{id: 'seun', pillar: calendar.pillar}], {crossLayerRepetitionOnly: true});
  const [arrival] = native.layers;
  const contacts = new Map(native.pairs.map(row => [row.right, row]));
  const palaceLinks = palaces.palaces.map(palace =>
    linkPalaceTransitContact(palace, chart.pillars[palace.position], arrival, contacts.get(palace.position), 'annualSymbol'));
  const groupLinks = groupLinksForTransit(native, 'seun');
  return {
    ...base, status: palaces.completeHour ? 'observed' : 'partial',
    observationsFrom: date(calendar.startsAt) < date(chart.solar) ? birthDay : calendar.startsAt,
    arrival, palaceLinks, groupLinks,
  };
}
