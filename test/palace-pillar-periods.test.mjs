import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit/calendar';
import {
  analyzeComprehensiveChart, COMPREHENSIVE_CHART_VERSION,
  analyzePalacePillarPeriods, listPalacePillarPeriods, projectPalacePillarPeriods,
  analyzePalaceStars, PALACE_STARS_VERSION, PALACE_PILLAR_PERIODS_VERSION, PALACE_STARS_CONVENTION,
} from 'saju-kit/service';

const options = {policy: PALACE_PILLAR_PERIODS_VERSION, convention: PALACE_STARS_CONVENTION};
const birthBasis = 'verified-chart';
const date = {y: 2000, m: 2, d: 9};
const birth = {...date, hh: 12, mm: 0};
const analyze = age => analyzePalacePillarPeriods({...options, birth, birthBasis, age});

test('the four printed approximate phases and sources stay visible without an age', () => {
  const periods = listPalacePillarPeriods();
  assert.deepEqual(periods.map(row => [row.position, row.nominalFromAge, row.nominalToAge]), [
    ['year', 0, 16], ['month', 16, 32], ['day', 32, 48], ['hour', 48, null],
  ]);
  assert.deepEqual(periods.map(row => row.source), [3128, 3129, 3130, 3131].map(id => 'https://nangwol.com/post/' + id));
  assert.ok(periods.slice(1).every(row => row.startsNear));
  assert.equal(periods.at(-1).endsAt, 'later-life');
  periods[0].nominalToAge = 99;
  const result = analyze();
  assert.equal(result.focus, null);
  assert.equal(result.phases[0].nominalToAge, 16);
  const native = getSaju(birth);
  const palace = analyzePalaceStars({birth, birthBasis, policy: PALACE_STARS_VERSION, convention: PALACE_STARS_CONVENTION});
  for (const phase of result.phases) {
    assert.deepEqual(phase.pillar, native.pillars[phase.position]);
    assert.deepEqual(phase.palaces, palace.palaces.filter(row => row.position === phase.position));
  }
});

test('nominal ages and all three named boundaries expose approximate focus', () => {
  for (const [age, expected] of [
    [0, ['year']], [15.5, ['year']], [16, ['year', 'month']], [16.5, ['month']],
    [32, ['month', 'day']], [48, ['day', 'hour']], [80, ['hour']],
  ]) {
    const result = analyze(age);
    assert.deepEqual(result.focus.candidates.map(candidate => candidate.position), expected);
    assert.equal(result.focus.status, expected.length === 2 ? 'approximate-boundary' : 'nominal-range');
    assert.equal(result.actualOutcome, null);
  }
  for (const age of [-1, NaN, Infinity, '32', null]) {
    assert.throws(() => analyze(age), {code: 'palace-pillar-periods-age'});
  }
});

test('missing hour and provisional observations retain the applicable phase labels', () => {
  const unknown = analyzePalacePillarPeriods({...options, birth: date, birthBasis, age: 48});
  assert.deepEqual(unknown.focus.candidates, [
    {position: 'day', observationStatus: 'observed'}, {position: 'hour', observationStatus: 'missing-pillar'},
  ]);
  assert.equal(unknown.phases[3].pillar, null);
  assert.ok(unknown.phases[3].palaces.every(row => !row.available && row.occupants.length === 0));
  const provisional = analyzePalacePillarPeriods({...options, birth, birthBasis: 'provisional-chart', age: 60});
  assert.deepEqual(provisional.focus.candidates, [{position: 'hour', observationStatus: 'restricted'}]);
  assert.ok(provisional.phases.every(phase => phase.pillar === null && phase.palaces.length === 0));
});

test('comprehensive projection agrees without introducing target-date or luck policy options', () => {
  const comprehensive = analyzeComprehensiveChart({birth, birthBasis, policy: COMPREHENSIVE_CHART_VERSION});
  assert.deepEqual(projectPalacePillarPeriods(comprehensive, {...options, age: 32}), analyze(32));
  assert.throws(() => analyzePalacePillarPeriods({...options, birth, birthBasis, targets: []}), {code: 'palace-pillar-periods-input'});
});
