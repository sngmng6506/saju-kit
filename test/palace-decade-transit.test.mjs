import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit/calendar';
import {getDaeun} from 'saju-kit/movement-v6';
import {analyzeTemporalContext, TEMPORAL_CONTEXT_VERSION} from 'saju-kit/temporal';
import {analyzePalaceDecadeTransit, PALACE_DECADE_TRANSIT_VERSION, PALACE_STARS_CONVENTION} from 'saju-kit/service';

const birth = {y: 2000, m: 2, d: 9, hh: 12, mm: 0};
const birthBasis = 'verified-chart';
const gender = '남';
const options = {policy: PALACE_DECADE_TRANSIT_VERSION, convention: PALACE_STARS_CONVENTION};
const saju = getSaju(birth);
const native = getDaeun({saju, birth, gender});
const analyze = (year, overrides = {}) => analyzePalaceDecadeTransit({...options, birth, birthBasis, gender, year, ...overrides});

test('both structured phases project the selected native band and exact same-layer palace evidence', () => {
  const year = 2026;
  const report = analyze(year);
  const nativeTime = analyzeTemporalContext({birth, birthBasis, gender, policy: TEMPORAL_CONTEXT_VERSION,
    target: {y: year, m: 6, d: 1, hh: 12, mm: 0, timeBasis: 'UTC+09:00'}});
  assert.deepEqual(report.band, nativeTime.daeun.band);
  assert.equal(report.calculation.policy, 'movement-minute-v6');
  assert.equal(report.calculation.precision, 'minute');
  assert.equal(report.actualOutcome, null);
  const nativeLayer = nativeTime.observations.layers.find(row => row.id === 'daeun');
  const nativePairs = nativeTime.observations.pairs.filter(row => row.left === 'daeun');
  assert.deepEqual(report.phases.map(phase => phase.layer), ['stem', 'branch']);
  for (const phase of report.phases) {
    assert.deepEqual(phase.arrival, nativeLayer[phase.layer]);
    assert.equal(phase.palaceLinks.length, 4);
    for (const palace of phase.palaceLinks) {
      const pair = nativePairs.find(row => row.right === palace.position);
      const isStem = phase.layer === 'stem';
      assert.equal(palace.layer, phase.layer);
      assert.equal(palace.evidence.decadeSymbol, report.band[phase.layer]);
      assert.equal(palace.evidence.natalSymbol, saju.pillars[palace.position][phase.layer]);
      assert.deepEqual(palace.evidence.elementRelation, isStem ? pair.stemRelation : pair.branchRelation);
      assert.deepEqual(palace.evidence.signals, isStem
        ? [pair.stemCombination].filter(Boolean) : pair.branchSignals);
    }
  }
  assert.deepEqual(report.phases[0].groupLinks, []);
});

test('the nominal half boundary returns both layers without claiming an exact change', () => {
  const first = native.pillars[0];
  const split = first.fromYear + 5;
  const boundary = analyze(split);
  assert.deepEqual(boundary.phases.map(({nominalFromYear, nominalThroughYear}) => [nominalFromYear, nominalThroughYear]),
    [[first.fromYear, split - 1], [split, first.toYear]]);
  assert.deepEqual(analyze(split - 1).phaseFocus.layers, ['stem']);
  assert.deepEqual(analyze(split + 1).phaseFocus.layers, ['branch']);
  assert.deepEqual(boundary.phaseFocus,
    {status: 'approximate-boundary', nominalSplitYear: split, transitionConfirmed: false, layers: ['stem', 'branch']});
});

test('unknown time, provisional status, and dates outside native bands have explicit outcomes', () => {
  const beforeBirth = analyze(1999);
  assert.deepEqual([beforeBirth.status, beforeBirth.reason, beforeBirth.band], ['before-birth', 'year-precedes-birth-year', null]);
  const beforeFirst = analyze(2000);
  assert.deepEqual([beforeFirst.status, beforeFirst.reason, beforeFirst.phaseFocus], ['outside-bands', 'before-first-band', null]);
  const afterLast = analyze(2100, {birth: {y: 1920, m: 2, d: 9, hh: 12, mm: 0}});
  assert.deepEqual([afterLast.status, afterLast.reason], ['outside-bands', 'after-last-band']);
  const missing = analyze(2026, {birth: {y: 2000, m: 2, d: 9}});
  const provisional = analyze(2026, {birthBasis: 'provisional-chart'});
  assert.deepEqual([missing.status, missing.reason, missing.phases], ['unavailable', 'missing-exact-supported-hour', []]);
  assert.deepEqual([provisional.status, provisional.reason, provisional.calculation], ['restricted', 'provisional-chart', null]);
  assert.throws(() => analyze(2101), {code: 'year-range'});
  assert.throws(() => analyze(2026, {gender: undefined}), {code: 'gender'});
});

test('equivalent lunar birth uses the same native solar input for decade calculation', () => {
  const lunar = saju.lunar;
  const lunarBirth = {y: lunar.year, m: lunar.month, d: lunar.day, leapMonth: lunar.leap,
    hh: birth.hh, mm: birth.mm, calendar: 'lunar'};
  assert.deepEqual(analyze(2026, {birth: lunarBirth}), analyze(2026));
});
