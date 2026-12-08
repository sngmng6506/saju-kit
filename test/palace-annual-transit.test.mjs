import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju, getTemporalPillars, getSeun} from 'saju-kit/calendar';
import {analyzeTemporalContext, TEMPORAL_CONTEXT_VERSION} from 'saju-kit/temporal';
import {analyzePalaceAnnualTransit, PALACE_ANNUAL_TRANSIT_VERSION, PALACE_STARS_CONVENTION} from 'saju-kit/service';

const birth = {y: 2000, m: 2, d: 9, hh: 12, mm: 0};
const birthBasis = 'verified-chart';
const options = {policy: PALACE_ANNUAL_TRANSIT_VERSION, convention: PALACE_STARS_CONVENTION};
const analyze = (overrides = {}) => analyzePalaceAnnualTransit({...options, birth, birthBasis, year: 2026, ...overrides});

test('annual stem and branch map to the exact natal palace layer and native pair evidence', () => {
  const result = analyze();
  const target = {...result.calendar.startsAt, timeBasis: 'UTC+09:00'};
  const native = analyzeTemporalContext({birth, birthBasis, target, policy: TEMPORAL_CONTEXT_VERSION});
  assert.deepEqual(result.calendar, getTemporalPillars(target).seun);
  assert.deepEqual(result.arrival, native.observations.layers.find(row => row.id === 'seun'));
  assert.equal(result.palaceLinks.length, 8);
  const natal = getSaju(birth).pillars;
  for (const link of result.palaceLinks) {
    const pair = native.observations.pairs.find(row => row.left === 'seun' && row.right === link.position);
    const stem = link.layer === 'stem';
    assert.equal(link.palaceId, link.position + '-' + link.layer);
    assert.equal(link.evidence.annualSymbol, result.calendar.pillar[link.layer]);
    assert.equal(link.evidence.natalSymbol, natal[link.position][link.layer]);
    assert.deepEqual(link.evidence.elementRelation, stem ? pair.stemRelation : pair.branchRelation);
    assert.deepEqual(link.evidence.signals, stem
      ? [pair.stemCombination].filter(Boolean) : pair.branchSignals);
    assert.equal(link.effectsConfirmed, false);
  }
});

test('new annual branch groups point only to the participating natal branch palaces', () => {
  const groupBirth = {...birth, hh: 0};
  const result = analyze({birth: groupBirth, year: 2004});
  const target = {...result.calendar.startsAt, timeBasis: 'UTC+09:00'};
  const native = analyzeTemporalContext({birth: groupBirth, birthBasis, target, policy: TEMPORAL_CONTEXT_VERSION});
  const expected = native.observations.groups.combined.filter(group =>
    group.newMembership && group.requiredTransitLayers.join() === 'seun');
  assert.deepEqual(result.groupLinks.map(({palaceIds, ...group}) => group), expected);
  assert.ok(result.groupLinks.length > 0);
  for (const group of result.groupLinks) {
    assert.deepEqual(group.requiredTransitLayers, ['seun']);
    assert.deepEqual(group.palaceIds, group.occurrences.filter(row => row.id !== 'seun').map(row => row.id + '-branch'));
    assert.ok(group.palaceIds.every(id => result.palaceLinks.some(link => link.palaceId === id)));
  }
});

test('year boundary, incomplete hour, provisional and before-birth scopes stay separate', () => {
  const before = analyze({year: 1998});
  assert.deepEqual([before.status, before.arrival, before.palaceLinks], ['before-birth', null, []]);
  const bornDuringAnnualYear = analyze({year: 2000});
  assert.deepEqual(bornDuringAnnualYear.observationsFrom, {y: 2000, m: 2, d: 9, hh: 12, mm: 0});
  const missing = analyze({birth: {y: 2000, m: 2, d: 9}});
  assert.equal(missing.status, 'partial');
  assert.deepEqual(analyze({birth: {y: 2000, m: 2, d: 9}, year: 2000}).observationsFrom,
    {y: 2000, m: 2, d: 9, hh: 0, mm: 0});
  assert.ok(missing.palaceLinks.filter(row => row.position === 'hour').every(row => row.status === 'missing-pillar' && row.evidence === null));
  const restricted = analyze({birthBasis: 'provisional-chart'});
  assert.deepEqual([restricted.status, restricted.arrival, restricted.palaceLinks], ['restricted', null, []]);
  const boundary = getSeun(2000).startsAt;
  const sameDay = analyze({year: 1999, birth: {y: boundary.y, m: boundary.m, d: boundary.d, hh: 0, mm: 0}});
  assert.equal(sameDay.status, 'observed');
  assert.deepEqual(sameDay.observationsFrom, {y: boundary.y, m: boundary.m, d: boundary.d, hh: 0, mm: 0});
  assert.equal(analyze({year: 1999, birth: boundary}).status, 'before-birth');
  assert.equal(analyze({year: 2100}).calendar.endsBefore.y, 2101);
  assert.throws(() => analyze({year: 2101}), {code: 'year-range'});
});
