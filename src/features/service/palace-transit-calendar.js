import {instantKey, solarTermInstant} from '../../core/calendar.js';
import {koreaOffsetMin} from '../../core/clock.js';
import {SajuError} from '../../core/error.js';
import {pillarFromIndex} from '../../core/ganji.js';

export const palaceInstantKey = ({y, m, d, hh, mm}) => instantKey(y, m, d, hh, mm);

export function getPalaceAnnualBasis(input) {
  const basis = input.annualBasis === undefined ? 'ipchun' : input.annualBasis;
  if (basis !== 'ipchun' && basis !== 'winter-solstice') {
    throw new SajuError('palace-annual-basis', '세운 기준은 ipchun 또는 winter-solstice로 지정해 주세요.');
  }
  return basis;
}

const winterSolstice = year => {
  const {y, m, d, hh, mm} = solarTermInstant(year, 23);
  return {y, m, d, hh, mm};
};

// Nangwol's psychological year uses the incoming annual pillar from the preceding winter solstice.
export function getWinterPalaceYear(year) {
  return {year, pillar: pillarFromIndex(year - 1984),
    startsAt: winterSolstice(year - 1), endsBefore: winterSolstice(year)};
}

export function annualPalaceCalendar(calendar, basis) {
  if (basis === 'ipchun') return calendar.seun;
  const {target} = calendar;
  const nextYear = palaceInstantKey(target) >= palaceInstantKey(winterSolstice(target.y));
  return getWinterPalaceYear(target.y + Number(nextYear));
}

export function palaceBirthLowerBound(chart, {hh, mm, timezone}) {
  const {y, m, d} = chart.solar;
  if (hh == null) return {y, m, d, hh: 0, mm: 0};
  const offset = timezone === 'Asia/Tokyo' ? 540 : koreaOffsetMin(y, m, d, hh);
  const at = new Date(Date.UTC(y, m - 1, d, hh, mm + 540 - offset));
  return {y: at.getUTCFullYear(), m: at.getUTCMonth() + 1, d: at.getUTCDate(),
    hh: at.getUTCHours(), mm: at.getUTCMinutes()};
}
