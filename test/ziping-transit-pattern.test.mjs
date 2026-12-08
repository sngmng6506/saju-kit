import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeZipingTransitPattern, ZIPING_TRANSIT_PATTERN_VERSION} from 'saju-kit/service';

const birth = {y: 1962, m: 4, d: 9, hh: 0, mm: 0};
const target = (y, m = 6) => ({y, m, d: 15, hh: 12, mm: 0, timeBasis: 'UTC+09:00'});
const analyze = overrides => analyzeZipingTransitPattern({
  policy: ZIPING_TRANSIT_PATTERN_VERSION, birth, birthBasis: 'verified-chart', gender: '남',
  target: target(2000), ...overrides,
});

test('Ding/Chen with visible Ren retains simultaneous formation, change and Jia observations', () => {
  const result = analyze();
  assert.equal(result.status, 'diagnostic');
  assert.equal(result.natal.matchesSourceCase, true);
  assert.deepEqual(result.natal.renPositions, ['year']);
  assert.equal(result.daeun.band.text, '무신');
  const {formation, change, counterevidence} = result.reviews;
  assert.deepEqual([formation.status, change.status, counterevidence.status], ['observed', 'observed', 'observed']);
  assert.deepEqual(formation.evidence.natalOccurrences, [
    {position: 'month', branch: '진'}, {position: 'hour', branch: '자'},
  ]);
  assert.deepEqual(formation.evidence.unobservedBefore, ['신']);
  assert.deepEqual(formation.evidence.unobservedAfter, []);
  assert.deepEqual(counterevidence.evidence.jiaPositions, ['month']);
  assert.deepEqual([result.selectedPattern, result.actualPatternChange, result.actualOutcome], [null, null, null]);
});

test('a natal water group and other transit layers do not count as decade completion', () => {
  const existing = analyze({birth: {y: 1992, m: 4, d: 11, hh: 0, mm: 0}, target: target(2029)});
  assert.equal(existing.daeun.band.branch, '신');
  assert.equal(existing.reviews.formation.status, 'not-observed');
  assert.deepEqual(existing.reviews.formation.evidence.unobservedBefore, []);
  const annualOnly = analyze({gender: undefined, target: target(2004)});
  assert.equal(annualOnly.daeun.status, 'not-requested');
  assert.equal(annualOnly.reviews.formation.status, 'unresolved');
  assert.equal(annualOnly.reviews.formation.evidence.unobservedAfter, null);
});

test('the Jia exception distinguishes unobserved Jia from Jia found only in hidden stems', () => {
  const base = {y: 1966, m: 4, d: 8, mm: 0};
  const absent = analyze({birth: {...base, hh: 0}, target: target(2024)});
  const hidden = analyze({birth: {...base, hh: 6}, target: target(2024)});
  for (const result of [absent, hidden]) assert.equal(result.reviews.change.status, 'observed');
  assert.equal(absent.reviews.counterevidence.status, 'not-observed');
  assert.equal(hidden.reviews.counterevidence.status, 'unresolved');
  assert.deepEqual(hidden.reviews.counterevidence.evidence.jiaPositions, []);
  assert.deepEqual(hidden.reviews.counterevidence.evidence.hiddenJiaPositions, ['hour']);
});

test('lack of required chart data stays distinct from cases outside the passage', () => {
  const missingHour = analyze({birth: {y: birth.y, m: birth.m, d: birth.d}});
  assert.equal(missingHour.status, 'partial');
  assert.equal(missingHour.reviews.change.status, 'unresolved');
  const differentDay = analyze({birth: {...birth, d: 10}});
  assert.equal(differentDay.status, 'out-of-scope');
  assert.equal(differentDay.reviews.formation.status, 'out-of-scope');
  const provisional = analyze({birthBasis: 'provisional-chart'});
  assert.deepEqual([provisional.status, provisional.natal, provisional.reviews], ['restricted', null, null]);
  assert.throws(() => analyze({target: target(1950)}), {code: 'temporal-before-birth'});
  assert.throws(() => analyze({targets: [target(2000)]}), {code: 'ziping-transit-pattern-input'});
});
