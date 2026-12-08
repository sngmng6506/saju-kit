import test from 'node:test';
import assert from 'node:assert/strict';
import {solarTermInstant} from 'saju-kit/calendar';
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

test('winter-solstice timeline compares the same psychological years as single queries', () => {
  const {key, ...solstice} = solarTermInstant(2025, 23);
  const at = {...solstice, timeBasis: 'UTC+09:00'};
  const targets = [target(2025, 12, 20), at, target(2026, 1, 15)];
  const annualBasis = 'winter-solstice';
  const result = timeline(targets, {annualBasis, includePalaceChanges: true});
  assert.equal(result.annualBasis, annualBasis);
  assert.deepEqual(result.frames, targets.map(value => single(value, {annualBasis})));
  assert.deepEqual(result.transitions.map(row => row.annualYearChanged), [true, false]);
  assert.throws(() => timeline(targets, {annualBasis: null}), {code: 'palace-annual-basis'});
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

test('optional palace comparisons preserve the existing timeline shape and compare exact natal contacts', () => {
  const targets = [target(2022, 2, 15), target(2023, 2, 15)];
  const original = timeline(targets);
  assert.deepEqual(timeline(targets, {includePalaceChanges: false}), original);
  assert.equal(Object.hasOwn(original.transitions[0], 'palaceChanges'), false);
  assert.throws(() => timeline(targets, {includePalaceChanges: 'true'}), {code: 'palace-transit-timeline-input'});

  const result = timeline(targets, {includePalaceChanges: true});
  const {palaceChanges, ...transition} = result.transitions[0];
  assert.deepEqual(transition, original.transitions[0]);
  assert.deepEqual(result.frames, original.frames);
  assert.equal(palaceChanges.annual.status, 'compared');
  const yearBranch = palaceChanges.annual.changes.find(row => row.palaceId === 'year-branch');
  const [before, after] = result.frames.map(frame =>
    frame.annual.palaceLinks.find(link => link.palaceId === yearBranch.palaceId).evidence);
  assert.equal(yearBranch.status, 'changed');
  assert.equal(yearBranch.layer, 'branch');
  assert.deepEqual(yearBranch.before, {
    transitSymbol: before.annualSymbol, natalSymbol: before.natalSymbol,
    elementRelation: before.elementRelation, repeatedBranch: before.repeatedBranch,
  });
  assert.deepEqual(yearBranch.after, {
    transitSymbol: after.annualSymbol, natalSymbol: after.natalSymbol,
    elementRelation: after.elementRelation, repeatedBranch: after.repeatedBranch,
  });
  const candidate = 'branch.seasonalHarmonyCandidate';
  const removed = yearBranch.removedSignals.find(signal => signal.type === candidate);
  const added = yearBranch.addedSignals.find(signal => signal.type === candidate);
  assert.deepEqual(removed, before.signals.find(signal => signal.type === candidate));
  assert.deepEqual(added, after.signals.find(signal => signal.type === candidate));
  assert.deepEqual(removed.members, added.members);
  assert.notDeepEqual(removed.matched, added.matched);
});

test('palace comparisons distinguish a decade focus change from changes to native contacts', () => {
  const result = timeline([target(2022), target(2023), target(2027)], {includePalaceChanges: true});
  const [focus, band] = result.transitions;
  assert.equal(focus.decadePhaseChanged, true);
  assert.equal(focus.decadeBandChanged, false);
  assert.deepEqual(focus.palaceChanges.decade.changes, []);

  assert.equal(band.decadeBandChanged, true);
  const nextLinks = result.frames[2].decade.phases.flatMap(phase => phase.palaceLinks);
  const changes = band.palaceChanges.decade.changes;
  assert.deepEqual(changes.map(row => row.palaceId), nextLinks.map(link => link.palaceId));
  assert.deepEqual(changes.map(row => row.after.transitSymbol), nextLinks.map(link => link.evidence.decadeSymbol));
});

test('palace comparisons distinguish missing birth hour and unavailable transit layers from empty changes', () => {
  const targets = [target(2026, 2, 15), target(2026, 2, 16)];
  const [partial] = timeline(targets, {
    includePalaceChanges: true, birth: {y: 2000, m: 2, d: 9},
  }).transitions;
  assert.equal(partial.palaceChanges.annual.status, 'partial');
  assert.deepEqual(partial.palaceChanges.annual.changes, ['stem', 'branch'].map(layer => ({
    palaceId: 'hour-' + layer, layer, status: 'unavailable',
    before: null, after: null, addedSignals: null, removedSignals: null,
  })));
  assert.deepEqual(partial.palaceChanges.decade, {
    status: 'unavailable', beforeStatus: 'unavailable', afterStatus: 'unavailable', changes: [],
  });

  const [unchanged] = timeline(targets, {includePalaceChanges: true, gender: undefined}).transitions;
  assert.deepEqual(unchanged.palaceChanges.annual.changes, []);
  assert.equal(unchanged.palaceChanges.annual.status, 'compared');
  assert.equal(unchanged.palaceChanges.decade.beforeStatus, 'not-requested');

  const [starts] = timeline([target(1999), targets[0]], {includePalaceChanges: true}).transitions;
  assert.deepEqual(starts.palaceChanges.annual, {
    status: 'unavailable', beforeStatus: 'before-birth', afterStatus: 'observed', changes: [],
  });
  const [provisional] = timeline(targets, {
    includePalaceChanges: true, birthBasis: 'provisional-chart',
  }).transitions;
  assert.equal(provisional.palaceChanges.annual.beforeStatus, 'restricted');
  assert.equal(provisional.palaceChanges.annual.status, 'unavailable');
});
