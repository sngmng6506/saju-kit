import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTemporalContext, TEMPORAL_CONTEXT_VERSION} from 'saju-kit/temporal';
import {solarTermInstant, getSeun} from 'saju-kit/calendar';
import {
  analyzePalaceAnnualTransit, analyzePalaceCombinedTransit, analyzePalaceDecadeTransit,
  PALACE_ANNUAL_TRANSIT_VERSION, PALACE_COMBINED_TRANSIT_VERSION, PALACE_DECADE_TRANSIT_VERSION,
  PALACE_STARS_CONVENTION,
} from 'saju-kit/service';

const birth = {y: 2000, m: 2, d: 9, hh: 12, mm: 0};
const target = {y: 2026, m: 1, d: 15, hh: 12, mm: 0, timeBasis: 'UTC+09:00'};
const birthBasis = 'verified-chart';
const gender = '남';
const convention = PALACE_STARS_CONVENTION;
const analyze = (input = {}) => analyzePalaceCombinedTransit({
  birth, birthBasis, gender, convention, target, policy: PALACE_COMBINED_TRANSIT_VERSION, ...input,
});

test('before Ipchun, annual and decade year labels remain distinct and equal their individual APIs', () => {
  const result = analyze();
  assert.deepEqual(result.years, {annual: 2025, decade: 2026});
  assert.deepEqual(result.annual, analyzePalaceAnnualTransit({
    birth, birthBasis, convention, policy: PALACE_ANNUAL_TRANSIT_VERSION, year: 2025,
  }));
  assert.deepEqual(result.decade, analyzePalaceDecadeTransit({
    birth, birthBasis, gender, convention, policy: PALACE_DECADE_TRANSIT_VERSION, year: 2026,
  }));
  const boundary = {...result.annual.calendar.endsBefore, timeBasis: 'UTC+09:00'};
  assert.deepEqual(analyze({target: boundary}).years, {annual: 2026, decade: 2026});
});

test('decade-to-annual contacts reuse the exact native direction and signals', () => {
  const result = analyze();
  const native = analyzeTemporalContext({birth, birthBasis, gender, target, policy: TEMPORAL_CONTEXT_VERSION});
  const pair = native.observations.pairs.find(row => row.left === 'daeun' && row.right === 'seun');
  const contacts = result.interactions;
  assert.deepEqual([contacts.left, contacts.right], ['daeun', 'seun']);
  assert.deepEqual(contacts.stem.elementRelation, pair.stemRelation);
  assert.deepEqual(contacts.stem.signals, [pair.stemCombination].filter(Boolean));
  assert.deepEqual(contacts.branch.elementRelation, pair.branchRelation);
  assert.deepEqual(contacts.branch.signals, pair.branchSignals);
  assert.equal(contacts.branch.repeatedBranch, pair.repeatedBranch);
  assert.equal(contacts.effectsConfirmed, false);
});

test('unavailable or omitted decade data does not discard usable annual evidence', () => {
  const optional = analyze({gender: undefined});
  assert.equal(optional.status, 'observed');
  assert.equal(optional.decadeStatus, 'not-requested');
  assert.equal(optional.interactions, null);
  assert.equal(optional.annual.palaceLinks.length, 8);
  const partial = analyze({birth: {y: 2000, m: 2, d: 9}});
  assert.equal(partial.status, 'partial');
  assert.equal(partial.decadeStatus, 'unavailable');
  assert.equal(partial.annual.palaceLinks.filter(row => row.status === 'observed').length, 6);
  assert.equal(partial.interactions, null);
  const before = analyze({target: {...target, y: 2000}});
  assert.deepEqual([before.status, before.annual, before.decade], ['before-birth', null, null]);
  const provisional = analyze({birthBasis: 'provisional-chart'});
  assert.deepEqual([provisional.status, provisional.decadeStatus, provisional.interactions], ['restricted', 'restricted', null]);
  assert.throws(() => analyze({target: {...target, timeBasis: 'UTC'}}), {code: 'temporal-time-basis'});
});

test('psychological seun changes at winter solstice while Ipchun remains the default', () => {
  const {key, ...solstice} = solarTermInstant(2025, 23);
  const at = {...solstice, timeBasis: 'UTC+09:00'};
  const minute = new Date(Date.UTC(at.y, at.m - 1, at.d, at.hh, at.mm) - 60_000);
  const before = {...at, y: minute.getUTCFullYear(), m: minute.getUTCMonth() + 1,
    d: minute.getUTCDate(), hh: minute.getUTCHours(), mm: minute.getUTCMinutes()};
  const annualBasis = 'winter-solstice';
  const args = {birth, birthBasis, convention, annualBasis, policy: PALACE_ANNUAL_TRANSIT_VERSION};
  const previous = analyze({target: before, annualBasis});
  const next = analyze({target: at, annualBasis});
  assert.deepEqual(previous.years, {annual: 2025, decade: 2025});
  assert.deepEqual(next.years, {annual: 2026, decade: 2025});
  assert.deepEqual(previous.annual.calendar.endsBefore, solstice);
  assert.deepEqual(next.annual.calendar.startsAt, solstice);
  assert.deepEqual(next.annual.calendar.pillar, getSeun(2026).pillar);
  assert.deepEqual(next.annual, analyzePalaceAnnualTransit({...args, year: 2026}));
  assert.equal(next.interactions.branch.annualSymbol, next.annual.arrival.pillar.branch);
  assert.equal(analyze({target: at}).years.annual, 2025);
  assert.deepEqual(analyze({target: at}).decade, next.decade);
  assert.deepEqual(analyze({target: {...target, y: 2100, m: 12, d: 31}, annualBasis}).annual,
    analyzePalaceAnnualTransit({...args, year: 2101}));
  assert.throws(() => analyze({annualBasis: 'unknown'}), {code: 'palace-annual-basis'});
});

test('the first supported target year can expose an earlier Ipchun seun label', () => {
  const t = {...target, y: 1900};
  const birth = {y: 1900, m: 1, d: 1, hh: 0, mm: 0};
  const result = analyze({birth, target: t, gender: undefined});
  assert.equal(result.years.annual, 1899);
  assert.equal(result.annual.calendar.year, 1899);
  assert.throws(() => analyzePalaceAnnualTransit({birth, birthBasis, convention,
    policy: PALACE_ANNUAL_TRANSIT_VERSION, year: 1899}), {code: 'year-range'});
});

test('known birth minute is the lower bound even within the same day', () => {
  const instant = {...target, y: birth.y, m: birth.m, d: birth.d, hh: 11, mm: 59};
  const before = analyze({target: instant});
  assert.deepEqual([before.status, before.annual, before.decade], ['before-birth', null, null]);
  const at = analyze({target: {...instant, hh: 12, mm: 0}});
  assert.deepEqual(at.annual.observationsFrom, birth);
  const {hh, mm, ...dateOnly} = birth;
  assert.equal(analyze({target: instant, birth: dateOnly}).annual.status, 'partial');
});

test('known historical Korean birth time is converted to the UTC+09:00 query clock', () => {
  const historic = {y: 1960, m: 1, d: 15, hh: 12, mm: 0};
  const at = {...historic, mm: 30, timeBasis: 'UTC+09:00'};
  assert.equal(analyze({birth: historic, target: {...at, mm: 29}}).status, 'before-birth');
  const after = analyze({birth: historic, target: at});
  assert.equal(after.annual.status, 'partial');
  assert.deepEqual(after.annual.observationsFrom, {...historic, mm: 30});
});
