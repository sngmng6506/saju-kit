import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePalaceCombinedTransit, analyzePalaceTransitTimeline, PALACE_COMBINED_TRANSIT_VERSION,
  PALACE_STARS_CONVENTION, PALACE_TRANSIT_TIMELINE_VERSION,
} from 'saju-kit/service';

const options = {
  birth: {y: 2000, m: 2, d: 9, hh: 12, mm: 0},
  birthBasis: 'verified-chart', gender: '남', convention: PALACE_STARS_CONVENTION,
};
const target = (y, m = 1, d = 1) => ({y, m, d, hh: 0, mm: 0, timeBasis: 'UTC+09:00'});
const single = (target, overrides) => analyzePalaceCombinedTransit({
  ...options, ...overrides, policy: PALACE_COMBINED_TRANSIT_VERSION, target,
});
const timeline = (targets, overrides) => analyzePalaceTransitTimeline({
  ...options, ...overrides, policy: PALACE_TRANSIT_TIMELINE_VERSION, targets,
});

test('palace transit timeline matches the single API across the exact Ipchun minute', () => {
  const {endsBefore} = single(target(2026)).annual.calendar;
  const instant = Date.UTC(endsBefore.y, endsBefore.m - 1, endsBefore.d, endsBefore.hh, endsBefore.mm);
  const earlier = new Date(instant - 60_000);
  const before = {
    ...target(earlier.getUTCFullYear(), earlier.getUTCMonth() + 1, earlier.getUTCDate()),
    hh: earlier.getUTCHours(), mm: earlier.getUTCMinutes(),
  };
  const after = {...endsBefore, timeBasis: 'UTC+09:00'};
  const targets = [target(2026), before, after];
  const result = timeline(targets);
  assert.deepEqual(result.frames, targets.map(value => single(value)));
  assert.deepEqual(result.frames.map(frame => frame.years), [
    {annual: 2025, decade: 2026}, {annual: 2025, decade: 2026}, {annual: 2026, decade: 2026},
  ]);
  assert.deepEqual(result.transitions, [
    {from: targets[0], to: before, annualYearChanged: false, decadeStatusChanged: false,
      decadeBandChanged: false, decadePhaseChanged: false},
    {from: before, to: after, annualYearChanged: true, decadeStatusChanged: false,
      decadeBandChanged: false, decadePhaseChanged: false},
  ]);
});

test('palace transit timeline distinguishes decade band and nominal phase changes', () => {
  const {fromYear, toYear} = single(target(2026)).decade.band;
  const years = [fromYear + 4, fromYear + 5, fromYear + 6, toYear + 1];
  const {frames, transitions} = timeline(years.map(year => target(year)));
  assert.deepEqual(frames.map(frame => frame.decade.phaseFocus.layers), [
    ['stem'], ['stem', 'branch'], ['branch'], ['stem'],
  ]);
  assert.deepEqual(transitions.map(row => row.decadeBandChanged), [false, false, true]);
  assert.deepEqual(transitions.map(row => row.decadePhaseChanged), [true, true, true]);
});

test('palace transit timeline retains the single API scopes for unavailable observations', () => {
  const targets = [target(1999), target(2000, 3), target(2026)];
  const overrides = [
    {gender: undefined},
    {birth: {y: 2000, m: 2, d: 9}},
    {birthBasis: 'provisional-chart'},
    {},
  ];
  for (const options of overrides) {
    const {frames, transitions} = timeline(targets, options);
    assert.deepEqual(frames, targets.map(value => single(value, options)));
    assert.ok(transitions.every(row => row.decadeBandChanged === null && row.decadePhaseChanged === null));
  }
  const {frames, transitions} = timeline(targets);
  assert.deepEqual(frames.map(frame => frame.decadeStatus), ['before-birth', 'outside-bands', 'observed']);
  assert.ok(transitions.every(row => row.decadeStatusChanged));
});

test('palace transit timeline requires 1 to 120 strictly ordered, valid KST instants', () => {
  const first = target(2026);
  const next = target(2026, 1, 2);
  assert.deepEqual(timeline([first]).transitions, []);
  const atLimit = Array.from({length: 120}, (_, i) => ({...first, hh: Math.floor(i / 60), mm: i % 60}));
  assert.equal(timeline(atLimit).frames.length, 120);
  for (const invalid of [[], [...atLimit, next]]) {
    assert.throws(() => timeline(invalid), {code: 'palace-transit-timeline-input'});
  }
  for (const invalid of [[first, first], [next, first]]) {
    assert.throws(() => timeline(invalid), {code: 'palace-transit-timeline-order'});
  }
  assert.throws(() => timeline([first], {target: next}), {code: 'palace-transit-timeline-input'});
  assert.throws(() => timeline([{...first, timeBasis: 'UTC'}]), {code: 'temporal-time-basis'});
  assert.throws(() => timeline(new Array(1)), {code: 'temporal-time-basis'});
  assert.throws(() => timeline([first], {gender: 'unknown'}), {code: 'gender'});
});
