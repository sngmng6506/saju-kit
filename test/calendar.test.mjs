import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { daeunSu, getDaeun, getSaju, lunarToSolar, solarToLunar, solarTermInstant, movementV6 } from '../src/index.js';
import { solarTermLabel } from '../src/core/calendar.js';
import { LUNAR_MONTHS } from '../src/data/lunar-months.js';
import { SajuError } from '../src/core/error.js';

const official = JSON.parse(readFileSync(new URL('./fixtures/kasi-solar-terms.json', import.meta.url), 'utf8'));
const lunarFixture = JSON.parse(readFileSync(new URL('./fixtures/kasi-lunar.json', import.meta.url), 'utf8'));

function minutesApart(got, want) {
  const toMin = (label) => {
    const [monthDay, hourMinute] = label.split(' ');
    const [month, day] = monthDay.split('-').map(Number);
    const [hour, minute] = hourMinute.split(':').map(Number);
    return ((month * 31 + day) * 24 + hour) * 60 + minute;
  };
  return Math.abs(toMin(got) - toMin(want));
}

test('2004년 월력요항 24절기와 분이 같다', () => {
  official['2004'].forEach((want, index) => {
    assert.equal(solarTermLabel(2004, index), want);
  });
});

test('2000년과 2016년 월력요항과 1분 이내다', () => {
  for (const year of ['2000', '2016']) {
    official[year].forEach((want, index) => {
      assert.ok(minutesApart(solarTermLabel(Number(year), index), want) <= 1, `${year} ${index}`);
    });
  }
  assert.equal(solarTermLabel(2000, 2), '02-04 21:40');
  assert.equal(solarTermLabel(2016, 2), '02-04 18:46');
});

test('음력 초하루가 월력요항과 같다', () => {
  for (const row of lunarFixture) {
    const [year, month, day, leap] = row.lunar;
    const [sy, sm, sd] = row.solar;
    assert.deepEqual(lunarToSolar(year, month, day, leap), { y: sy, m: sm, d: sd });
    const back = solarToLunar(sy, sm, sd);
    assert.equal(back.year, year);
    assert.equal(back.month, month);
    assert.equal(back.day, day);
    assert.equal(back.leap, leap);
  }
});

test('2000-01-01 정오는 기묘년 병자월 무오일이다', () => {
  const result = getSaju({ y: 2000, m: 1, d: 1, hh: 12, mm: 0 });
  assert.equal(result.pillars.year.text, '기묘');
  assert.equal(result.pillars.month.text, '병자');
  assert.equal(result.pillars.day.text, '무오');
  assert.equal(result.pillars.hour.text, '무오');
  assert.equal(result.lunar.year, 1999);
  assert.equal(result.lunar.month, 11);
  assert.equal(result.lunar.day, 25);
});

test('현대 한국 표준시의 시주 경계와 일간별 시간 천간을 계산한다', () => {
  // 2000-01-01 무오일, 한국 고정 30분 보정 후 시주 경계.
  const expected = [[0, '임자'], [1, '임자'], [2, '계축'], [3, '계축'], [21, '임술'], [22, '계해'], [23, '계해']];
  for (const [hh, text] of expected) {
    assert.equal(getSaju({ y: 2000, m: 1, d: 1, hh, mm: 0 }).pillars.hour.text, text, String(hh));
  }
  assert.equal(getSaju({ y: 2000, m: 1, d: 2 }).pillars.hour, null);
  assert.throws(() => getSaju({ y: 2000, m: 1, d: 1, hh: 23, mm: 59 }), (e) => e.code === 'day-boundary');
});

test('과거 비표준 법정시의 시주는 추측하지 않고 생략한다', () => {
  const result = getSaju({ y: 1955, m: 4, d: 15, hh: 12, mm: 0 });
  assert.equal(result.pillars.hour, null);
  assert.match(result.hourOmitted, /법정시/);
});

test('입춘 시각에 연주와 월주가 바뀐다', () => {
  const before = getSaju({ y: 2000, m: 2, d: 4, hh: 21, mm: 39 });
  const at = getSaju({ y: 2000, m: 2, d: 4, hh: 21, mm: 40 });
  assert.equal(before.pillars.year.text, '기묘');
  assert.equal(before.pillars.month.text, '정축');
  assert.equal(at.pillars.year.text, '경진');
  assert.equal(at.pillars.month.text, '무인');
  assert.equal(before.pillars.day.text, at.pillars.day.text);
});

test('시각이 없는 절입일은 연주를 추측하지 않는다', () => {
  assert.throws(() => getSaju({ y: 2000, m: 2, d: 4 }), (error) => error.code === 'time-required');
});

test('한국 시주는 30분 보정하고 자시 귀속 및 절기 기준은 유지한다', () => {
  const birth={y:2000,m:1,d:1};
  for(const [hh,mm,text] of [[0,0,'임자'],[0,29,'임자'],[1,29,'임자'],[1,30,'계축'],[3,29,'계축'],[3,30,'갑인'],[21,29,'임술'],[21,30,'계해'],[23,0,'계해'],[23,29,'계해']]){
    const result=getSaju({...birth,hh,mm});
    assert.equal(result.pillars.day.text,'무오');
    assert.equal(result.pillars.hour.text,text);
    assert.deepEqual(result.solar,birth);
  }
  assert.throws(()=>getSaju({...birth,hh:23,mm:30}),{code:'day-boundary'});
  assert.equal(getSaju({...birth,hh:1,mm:0,timezone:'Asia/Tokyo'}).pillars.hour.text,'계축');
  assert.throws(()=>getSaju({...birth,hh:23,mm:0,timezone:'Asia/Tokyo'}),{code:'day-boundary'});
  const late={...birth,hh:23,mm:0},saju=getSaju(late);
  assert.equal(getDaeun({saju,birth:late,gender:'남'}).pillars.length,10);
});

test('서머타임 절입 시각은 법정시와 협정세계시+9가 갈리면 거부한다', () => {
  const [monthDay, hourMinute] = solarTermLabel(1987, 14).split(' ');
  const [month, day] = monthDay.split('-').map(Number);
  const [hour, minute] = hourMinute.split(':').map(Number);
  assert.throws(
    () => getSaju({ y: 1987, m: month, d: day, hh: hour, mm: minute }),
    (error) => error.code === 'clock-policy-open',
  );
  const midday = getSaju({ y: 1987, m: 6, d: 15, hh: 12, mm: 0 });
  assert.equal(midday.pillars.hour, null);
});

test('1955년 4월 15일 정오는 30분 오프셋이어도 절과 멀어 계산된다', () => {
  const result = getSaju({ y: 1955, m: 4, d: 15, hh: 12, mm: 0 });
  assert.equal(result.pillars.hour, null);
  assert.ok(result.pillars.year.text);
});

test('지원 범위 밖과 없는 윤달은 오류다', () => {
  assert.throws(() => getSaju({ y: 1899, m: 12, d: 31 }), (error) => error instanceof SajuError);
  assert.throws(() => lunarToSolar(2016, 5, 1, true), (error) => error.code === 'lunar-date');
});

test('실제 존재하는 음력 2월 30일은 양력 검증에 막히지 않는다', () => {
  const row = LUNAR_MONTHS.find(([year, month, , , , , days]) => year >= 1901 && year <= 2099 && month === 2 && days === 30);
  assert.ok(row, '테스트용 30일 음력 2월이 있어야 함');
  const [y, m, leap] = row;
  const solar = lunarToSolar(y, m, 30, leap === 1);
  const saju = getSaju({ y, m, d: 30, calendar: 'lunar', leapMonth: leap === 1, hh: 12, mm: 0 });
  assert.deepEqual(saju.solar, solar);
  assert.deepEqual(saju.lunar, { year: y, month: m, day: 30, leap: leap === 1 });
});

test('양력 날짜와 음력 날짜 입력에 소수·문자열·존재하지 않는 날짜를 허용하지 않는다', () => {
  const badSolar = [[2000, 2, 30], [1900, 2, 29], [2024, 4, 31], [2000, 1.5, 1], ['2000', 1, 1], [NaN, 1, 1]];
  for (const [y, m, d] of badSolar) {
    assert.throws(() => solarToLunar(y, m, d), (error) => error instanceof SajuError);
  }
  for (const day of [0, 1.5, NaN, '1', 32]) {
    assert.throws(() => lunarToSolar(2000, 1, day), (error) => error.code === 'lunar-date');
  }
  assert.throws(() => lunarToSolar(2000, 1, 1, 'false'), (error) => error.code === 'lunar-date');
  assert.throws(() => getSaju({ y: 2000, m: 1, d: 1, leapMonth: 'false' }), (error) => error.code === 'leap-month');
  assert.deepEqual(solarToLunar(2000, 2, 29), { year: 2000, month: 1, day: 25, leap: false });
});

test('대운은 입력 사주와 출생일의 연월일주가 다르면 거부한다', () => {
  const birth = { y: 2000, m: 1, d: 1, hh: 12, mm: 0 };
  const saju = getSaju(birth);
  for (const key of ['year', 'month', 'day', 'hour']) {
    const altered = { ...saju, pillars: { ...saju.pillars, [key]: { ...saju.pillars[key], text: '갑자' } } };
    assert.throws(() => getDaeun({ saju: altered, gender: '남', birth }), (error) => error.code === 'saju-mismatch', key);
  }
  assert.ok(getDaeun({ saju, gender: '남', birth }).pillars.length === 10);
});

test('음력과 양력 입력의 사주·대운 결과가 같다', () => {
  const solar = getSaju({ y: 2000, m: 1, d: 1, hh: 12, mm: 0 });
  const lunar = getSaju({ y: 1999, m: 11, d: 25, calendar: 'lunar', hh: 12, mm: 0 });
  assert.deepEqual(lunar.pillars, solar.pillars);
  assert.deepEqual(lunar.solar, solar.solar);
  assert.deepEqual(
    getDaeun({ saju: lunar, gender: '남', birth: { ...solar.solar, hh: 12, mm: 0 } }),
    getDaeun({ saju: solar, gender: '남', birth: { ...solar.solar, hh: 12, mm: 0 } }),
  );
});

test('정수일 1사2입', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 19, 20, 21, 25, 32].map(daeunSu), [1, 1, 1, 1, 1, 2, 6, 7, 7, 8, 11]);
});

test('2000-01-01의 대운수는 여 2, 남 8이다', () => {
  const saju = getSaju({ y: 2000, m: 1, d: 1, hh: 12, mm: 0 });
  const birth = { y: 2000, m: 1, d: 1, hh: 12, mm: 0 };
  const female = getDaeun({ saju, gender: '여', birth });
  const male = getDaeun({ saju, gender: '남', birth });
  assert.equal(female.direction, '순행');
  assert.equal(female.days, 5);
  assert.equal(female.startAge, 2);
  assert.equal(female.ageSystem, '세는나이');
  assert.equal(female.pillars.length, 10);
  assert.deepEqual(female.pillars[0], {
    stem: '정', branch: '축', text: '정축', fromAge: 2, toAge: 11, fromYear: 2001, toYear: 2010,
  });
  assert.deepEqual(female.pillars[1], {
    stem: '무', branch: '인', text: '무인', fromAge: 12, toAge: 21, fromYear: 2011, toYear: 2020,
  });
  assert.equal(male.direction, '역행');
  assert.equal(male.days, 25);
  assert.equal(male.startAge, 8);
  assert.deepEqual(male.pillars[0], {
    stem: '을', branch: '해', text: '을해', fromAge: 8, toAge: 17, fromYear: 2007, toYear: 2016,
  });
  assert.deepEqual(male.pillars[1], {
    stem: '갑', branch: '술', text: '갑술', fromAge: 18, toAge: 27, fromYear: 2017, toYear: 2026,
  });
  assert.equal(female.pillars[9].fromAge, 92);
  assert.equal(female.pillars[9].toYear - female.pillars[9].fromYear, 9);
});

test('절입일 2000-01-06 정오는 순행 10, 역행 1이다', () => {
  const saju = getSaju({ y: 2000, m: 1, d: 6, hh: 12, mm: 0 });
  const birth = { y: 2000, m: 1, d: 6, hh: 12, mm: 0 };
  assert.equal(saju.pillars.month.text, '정축');
  const female = getDaeun({ saju, gender: '여', birth });
  const male = getDaeun({ saju, gender: '남', birth });
  assert.equal(female.startAge, 10);
  assert.equal(female.pillars[0].text, '무인');
  assert.equal(female.pillars[0].fromYear, 2009);
  assert.equal(female.pillars[0].toYear, 2018);
  assert.equal(male.startAge, 1);
  assert.equal(male.pillars[0].text, '병자');
  assert.equal(male.pillars[0].fromYear, 2000);
  assert.equal(male.pillars[0].toYear, 2009);
});

test('역행이 갑자 월주 앞이면 계해로 넘어간다', () => {
  const saju = getSaju({ y: 1989, m: 1, d: 1, hh: 12, mm: 0 });
  const birth = { y: 1989, m: 1, d: 1, hh: 12, mm: 0 };
  assert.equal(saju.pillars.month.text, '갑자');
  const female = getDaeun({ saju, gender: '여', birth });
  assert.equal(female.direction, '역행');
  assert.equal(female.pillars[0].text, '계해');
  assert.equal(female.pillars[0].fromYear, 1989 + female.startAge - 1);
});

test('성별이 없으면 대운 방향을 추측하지 않는다', () => {
  const saju = getSaju({ y: 2000, m: 1, d: 1, hh: 12, mm: 0 });
  assert.throws(() => getDaeun({ saju, gender: '모름', birth: { y: 2000, m: 1, d: 1, hh: 12, mm: 0 } }), (error) => error.code === 'gender');
});

test('공개 절기 조회의 연도·순번 검증은 SajuError를 반환한다', () => {
  for (const year of [1898, 2102, 2000.5, '2000', NaN, undefined, null]) {
    assert.throws(() => solarTermInstant(year, 2), (e) => e instanceof SajuError && e.code === 'range');
  }
  for (const index of [-1, 24, 2.5, '2', NaN, undefined, null]) {
    assert.throws(() => solarTermInstant(2000, index), (e) => e instanceof SajuError && e.code === 'solar-term-index');
  }
  for (const year of [1899, 2101]) {
    assert.equal(solarTermInstant(year, 0).y, year);
    assert.equal(solarTermInstant(year, 23).y, year);
  }
});

test('생시 미상인 날짜가 역사적 법정시에서 절입일이면 연월주를 추측하지 않는다', () => {
  // UTC+09 table 1954-12-08 00:28, legal UTC+08:30 1954-12-07 23:58.
  assert.equal(solarTermInstant(1954, 22).key, '1954-12-08T00:28');
  const date = { y: 1954, m: 12, d: 7 };
  assert.throws(() => getSaju(date), { code: 'time-required' });
  assert.equal(getSaju({ ...date, hh: 12, mm: 0 }).pillars.month.text, '을해');
  assert.equal(getSaju({ y: 1954, m: 12, d: 6 }).pillars.hour, null);
});

test('양 대운 정책에서 간지 text뿐 아니라 천간·지지를 생일과 대조한다', () => {
  const birth = { y: 2000, m: 1, d: 1, hh: 12, mm: 0 };
  const saju = getSaju(birth);
  for (const get of [getDaeun, movementV6.getDaeun]) {
    assert.equal(get({ saju, birth, gender: '남' }).direction, '역행');
    for (const position of ['year', 'month', 'day', 'hour']) {
      for (const [field, value] of [['stem', '갑'], ['branch', '자']]) {
        const original = saju.pillars[position];
        if (original[field] === value) continue;
        const malformed = {
          ...saju,
          pillars: { ...saju.pillars, [position]: { ...original, [field]: value } },
        };
        assert.throws(() => get({ saju: malformed, gender: '남', birth }), { code: 'saju-mismatch' });
      }
    }
  }
});
