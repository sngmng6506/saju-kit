import { SOLAR_TERM_MIN_YEAR, SOLAR_TERMS } from '../data/solar-terms.js';
import { LUNAR_MONTHS } from '../data/lunar-months.js';
import { koreaOffsetMin } from './clock.js';
import { SajuError } from './error.js';
import { BRANCHES, STEMS, mod, pillarFromIndex, monthPillarForYear } from './ganji.js';

export const BIRTH_MIN = { y: 1900, m: 1, d: 1 };
export const BIRTH_MAX = { y: 2100, m: 12, d: 31 };
const JEOL_INDEXES = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
const JEOL_BRANCH = {
  0: 1, 2: 2, 4: 3, 6: 4, 8: 5, 10: 6, 12: 7, 14: 8, 16: 9, 18: 10, 20: 11, 22: 0,
};
const DAY_ANCHOR = Date.UTC(2000, 0, 1);

function pad(value, width = 2) {
  return String(value).padStart(width, '0');
}

export function instantKey(y, m, d, hh, mm) {
  return `${pad(y, 4)}-${pad(m)}-${pad(d)}T${pad(hh)}:${pad(mm)}`;
}

export function dateKey(y, m, d) {
  return y * 10000 + m * 100 + d;
}

function shiftWall(y, m, d, hh, mm, deltaMin) {
  const shifted = new Date(Date.UTC(y, m - 1, d, hh, mm + deltaMin));
  return {
    y: shifted.getUTCFullYear(),
    m: shifted.getUTCMonth() + 1,
    d: shifted.getUTCDate(),
    hh: shifted.getUTCHours(),
    mm: shifted.getUTCMinutes(),
  };
}

export function solarTermLabel(year, index) {
  if (!Number.isInteger(year) || year < SOLAR_TERM_MIN_YEAR || year > SOLAR_TERM_MIN_YEAR + SOLAR_TERMS.length - 1) {
    throw new SajuError('range', '절기 표 범위 밖의 해입니다.');
  }
  if (!Number.isInteger(index) || index < 0 || index >= 24) {
    throw new SajuError('solar-term-index', '절기 순번은 0부터 23까지의 정수입니다.');
  }
  return SOLAR_TERMS[year - SOLAR_TERM_MIN_YEAR][index];
}

export function solarTermInstant(year, index) {
  const [monthDay, hourMinute] = solarTermLabel(year, index).split(' ');
  const [m, d] = monthDay.split('-').map(Number);
  const [hh, mm] = hourMinute.split(':').map(Number);
  return { y: year, m, d, hh, mm, key: instantKey(year, m, d, hh, mm) };
}

function validDate(y, m, d) {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function inBirthRange(y, m, d) {
  const key = dateKey(y, m, d);
  return key >= dateKey(BIRTH_MIN.y, BIRTH_MIN.m, BIRTH_MIN.d) && key <= dateKey(BIRTH_MAX.y, BIRTH_MAX.m, BIRTH_MAX.d);
}

function addDays(y, m, d, days) {
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() };
}

function findLunarMonth(year, month, leap) {
  return LUNAR_MONTHS.find((item) => item[0] === year && item[1] === month && item[2] === (leap ? 1 : 0));
}

export function lunarToSolar(year, month, day, leap = false) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day) || typeof leap !== 'boolean') {
    throw new SajuError('lunar-date', '음력 연월일은 정수이고 윤달 여부는 참 또는 거짓이어야 합니다.');
  }
  const found = findLunarMonth(year, month, leap);
  if (!found) throw new SajuError('lunar-date', '없는 음력 달입니다.');
  const days = found[6];
  if (day < 1 || day > days) throw new SajuError('lunar-date', '없는 음력 날짜입니다.');
  return addDays(found[3], found[4], found[5], day - 1);
}

export function solarToLunar(y, m, d) {
  if (!validDate(y, m, d)) throw new SajuError('date', '없는 양력 날짜입니다.');
  const key = dateKey(y, m, d);
  let found = null;
  for (const item of LUNAR_MONTHS) {
    const start = dateKey(item[3], item[4], item[5]);
    if (start <= key) found = item;
    else break;
  }
  if (!found) throw new SajuError('range', '음력으로 바꿀 수 있는 날짜가 아닙니다.');
  const start = Date.UTC(found[3], found[4] - 1, found[5]);
  const target = Date.UTC(y, m - 1, d);
  const day = Math.round((target - start) / 86400000) + 1;
  if (day < 1 || day > found[6]) throw new SajuError('range', '음력으로 바꿀 수 있는 날짜가 아닙니다.');
  return { year: found[0], month: found[1], day, leap: found[2] === 1 };
}

function latestJeol(key) {
  const year = Number(key.slice(0, 4));
  let best = null;
  for (const candidate of [year - 1, year, year + 1]) {
    for (const index of JEOL_INDEXES) {
      const term = solarTermInstant(candidate, index);
      if (term.key <= key && (!best || term.key > best.key)) best = { ...term, index };
    }
  }
  if (!best) throw new SajuError('range', '절기를 찾지 못했습니다.');
  return best;
}

function jeolOnDate(y, m, d) {
  const key = dateKey(y, m, d);
  for (const year of [y - 1, y, y + 1]) {
    for (const index of JEOL_INDEXES) {
      const term = solarTermInstant(year, index);
      if (dateKey(term.y, term.m, term.d) === key) return true;
    }
  }
  return false;
}

/** Civil Gregorian date, midnight boundary; independent of solar terms and legal clock policy. */
export function getDayPillar({ y, m, d } = {}) {
  if (!validDate(y, m, d)) throw new SajuError('date', '없는 양력 날짜입니다.');
  if (!inBirthRange(y, m, d)) throw new SajuError('range', '지원 날짜 범위 밖입니다.');
  const dayNumber = Math.round((Date.UTC(y, m - 1, d) - DAY_ANCHOR) / 86400000);
  return pillarFromIndex(54 + dayNumber);
}

function pillarsAt(y, m, d, hh, mm) {
  const key = instantKey(y, m, d, hh, mm);
  const lichun = solarTermInstant(y, 2);
  const sajuYear = key >= lichun.key ? y : y - 1;
  const year = pillarFromIndex(sajuYear - 1984);
  const jeol = latestJeol(key);
  const month = monthPillarForYear(sajuYear, JEOL_BRANCH[jeol.index]);
  const day = getDayPillar({ y, m, d });
  return { year, month, day };
}

// 시주 계산의 간지 함수: 보정된 시각의 시간대(0~22)를 받는다. 자시는 0으로 표현한다.
export function hourPillar(dayStem, hour) {
  const dayStemIndex = STEMS.indexOf(dayStem);
  if (dayStemIndex < 0 || !Number.isInteger(hour) || hour < 0 || hour > 22) {
    throw new SajuError('hour-pillar', '시주를 계산할 수 없는 시각 또는 일간입니다.');
  }
  const branchIndex = Math.floor((hour + 1) / 2) % 12;
  const stemIndex = mod((dayStemIndex % 5) * 2 + branchIndex, 10);
  return {
    stem: STEMS[stemIndex],
    branch: BRANCHES[branchIndex],
    text: STEMS[stemIndex] + BRANCHES[branchIndex],
  };
}

function samePillars(left, right) {
  return left.year.text === right.year.text && left.month.text === right.month.text;
}

function resolveClock(y, m, d, hh, mm, timezone) {
  const offsetAt = timezone === 'Asia/Tokyo' ? () => 540 : koreaOffsetMin;
  if (hh == null) {
    if (jeolOnDate(y, m, d)) {
      throw new SajuError('time-required', '절입일이라 태어난 시각이 있어야 연주와 월주를 정합니다.');
    }
    const asUtc9 = pillarsAt(y, m, d, 12, 0);
    // A legal clock offset can move a near-midnight jeol onto an adjacent
    // civil date, even when the UTC+09 table has no jeol on the input date.
    // Check the legal day's endpoints rather than just the representative
    // noon; existing legal standard/DST transitions lie within these bounds.
    for (const [hour, minute] of [[0, 0], [23, 59]]) {
      const offset = offsetAt(y, m, d, hour);
      if (offset === 540) continue;
      const legal = shiftWall(y, m, d, hour, minute, 540 - offset);
      const asLegal = pillarsAt(legal.y, legal.m, legal.d, legal.hh, legal.mm);
      if (!samePillars(asUtc9, asLegal)) {
        throw new SajuError('time-required', '이 날짜는 당시 표준시와 협정세계시+9의 연주·월주가 갈립니다. 태어난 시각이 필요합니다.');
      }
    }
    return asUtc9;
  }
  // Korean UTC+09:00 births use a fixed -30 minute hour-branch convention.
  // Keep the existing unresolved late-rat day attribution, now from 23:30.
  const correctedKorea = timezone === 'Asia/Seoul' && offsetAt(y, m, d, hh) === 540;
  if (hh === 23 && (!correctedKorea || mm >= 30)) {
    throw new SajuError('day-boundary', '자시의 일주 경계를 정하기 전에 계산하지 않습니다.');
  }
  const offset = offsetAt(y, m, d, hh);
  if (offset !== 540) {
    const legal = shiftWall(y, m, d, hh, mm, 540 - offset);
    const asUtc9 = pillarsAt(y, m, d, hh, mm);
    const asLegal = pillarsAt(legal.y, legal.m, legal.d, legal.hh, legal.mm);
    if (!samePillars(asUtc9, asLegal)) {
      throw new SajuError('clock-policy-open', '당시 법정시와 협정세계시+9의 연주·월주가 달라 계산하지 않습니다.');
    }
  }
  return pillarsAt(y, m, d, hh, mm);
}

export function getSaju({
  y, m, d, hh = null, mm = null, calendar = 'solar', leapMonth = false, options, timezone = 'Asia/Seoul',
} = {}) {
  if (timezone !== 'Asia/Seoul' && timezone !== 'Asia/Tokyo') {
    throw new SajuError('timezone', '지원하지 않는 출생 시간대입니다.');
  }
  if (timezone === 'Asia/Tokyo' && calendar !== 'solar') {
    throw new SajuError('calendar', '일본 출생 시간대는 양력 입력만 지원합니다.');
  }
  if (options && (options.trueSolarTime || options.dayBoundary || options.tzCorrection)) {
    throw new SajuError('option-open', '시간 보정과 자시 옵션은 아직 쓰지 않습니다.');
  }
  if (calendar !== 'solar' && calendar !== 'lunar') {
    throw new SajuError('calendar', '달력은 양력 또는 음력입니다.');
  }
  if (typeof leapMonth !== 'boolean') {
    throw new SajuError('leap-month', '윤달 여부는 참 또는 거짓이어야 합니다.');
  }
  if (leapMonth && calendar !== 'lunar') {
    throw new SajuError('leap-month', '윤달은 음력 입력에서만 고릅니다.');
  }
  if ((hh == null) !== (mm == null)) {
    throw new SajuError('time', '시와 분을 함께 넣거나 둘 다 비웁니다.');
  }
  if (hh != null && (!Number.isInteger(hh) || hh < 0 || hh > 23 || !Number.isInteger(mm) || mm < 0 || mm > 59)) {
    throw new SajuError('time', '시각이 올바르지 않습니다.');
  }
  // 음력 2월 30일처럼 양력 날짜로는 존재하지 않아도 유효한 음력일 수 있다.
  if (calendar === 'solar' && !validDate(y, m, d)) throw new SajuError('date', '없는 양력 날짜입니다.');

  let solar = { y, m, d };
  let lunar = null;
  if (calendar === 'lunar') {
    solar = lunarToSolar(y, m, d, leapMonth);
    lunar = { year: y, month: m, day: d, leap: leapMonth };
  }
  if (!inBirthRange(solar.y, solar.m, solar.d)) {
    throw new SajuError('range', '1900년 1월 1일부터 2100년 12월 31일까지 계산합니다.');
  }
  if (timezone === 'Asia/Tokyo' && solar.y < 1970) {
    throw new SajuError('timezone-range', '일본 출생 시간대는 1970년 이후만 지원합니다.');
  }
  if (!lunar) lunar = solarToLunar(solar.y, solar.m, solar.d);
  const pillars = resolveClock(solar.y, solar.m, solar.d, hh, mm, timezone);
  // 비표준 법정시에서는 시주를 임의로 보정하지 않는다.
  const supportedHour = hh != null && (timezone === 'Asia/Tokyo' || koreaOffsetMin(solar.y, solar.m, solar.d, hh) === 540);
  // Only the hour branch is corrected. Civil birth date, the actual solar-term
  // instant and elapsed minutes for daeun are not shifted. 00:00–00:29 stays
  // the civil date's early-rat hour; no new day-boundary policy is introduced.
  const hourClock = supportedHour && timezone === 'Asia/Seoul'
    ? mod(hh * 60 + mm - 30, 1440) : hh * 60 + mm;
  const correctedHour = Math.floor(hourClock / 60);
  const hour = supportedHour ? hourPillar(pillars.day.stem, correctedHour === 23 ? 0 : correctedHour) : null;
  return {
    pillars: { ...pillars, hour },
    solar,
    lunar,
    hourOmitted: hh == null
      ? '출생시각을 입력하지 않아 시주를 계산하지 않았습니다.'
      : hour == null
        ? '당시 한국 법정시 보정 정책이 확정되지 않아 시주를 계산하지 않았습니다.'
        : null,
  };
}
