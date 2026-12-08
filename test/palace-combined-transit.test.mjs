import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTemporalContext, TEMPORAL_CONTEXT_VERSION} from 'saju-kit/temporal';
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
