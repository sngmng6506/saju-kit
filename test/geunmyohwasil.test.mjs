import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit/calendar';
import {analyzeNatalRelations, analyzeNatalStructure} from 'saju-kit/natal';
import {
  analyzeComprehensiveChart, COMPREHENSIVE_CHART_VERSION,
  analyzeGeunmyohwasil, projectGeunmyohwasil, GEUNMYOHWASIL_VERSION, GEUNMYOHWASIL_TEACHING_AGE_SCHEME,
  analyzePalacePillarPeriods, PALACE_PILLAR_PERIODS_VERSION, PALACE_STARS_CONVENTION,
} from 'saju-kit/service';

const policy = GEUNMYOHWASIL_VERSION;
const ageScheme = GEUNMYOHWASIL_TEACHING_AGE_SCHEME;
const birthBasis = 'verified-chart';
const date = {y: 2000, m: 2, d: 9};
const birth = {...date, hh: 12, mm: 0};
const analyze = options => analyzeGeunmyohwasil({policy, birthBasis, birth, ...options});

test('classical four symbols show native pillars and the two named structural links without ages by default', () => {
  const report = analyze();
  const saju = getSaju(birth);
  const structure = analyzeNatalStructure({saju});
  const relations = analyzeNatalRelations({saju});
  assert.equal(report.ageView, null);
  assert.equal(report.source.work, '삼명통회');
  assert.deepEqual(report.stages.map(({position, hanja, label}) => [position, hanja, label]), [
    ['year', '根', '뿌리'], ['month', '苗', '싹'], ['day', '花', '꽃'], ['hour', '實', '열매'],
  ]);
  for (const stage of report.stages) {
    assert.deepEqual(stage.pillar, saju.pillars[stage.position]);
    assert.deepEqual(stage.structure, structure.pillars[stage.position]);
  }
  assert.deepEqual(report.links.map(link => [link.from, link.to]), [['year', 'month'], ['day', 'hour']]);
  for (const link of report.links) {
    assert.deepEqual(link.relation, relations.pairs.find(pair => pair.left === link.from && pair.right === link.to));
  }
  assert.equal(report.actualOutcome, null);
});

test('the teaching table is opt-in, preserves overlap, and stays separate from Nangwol ages', () => {
  assert.throws(() => analyze({age: 31}), {code: 'geunmyohwasil-age-scheme'});
  assert.throws(() => analyze({ageScheme: 'nangwol', age: 31}), {code: 'geunmyohwasil-age-scheme'});
  assert.throws(() => analyze({ageScheme, age: NaN}), {code: 'geunmyohwasil-age'});
  const table = analyze({ageScheme}).ageView;
  assert.equal(table.focus, null);
  assert.deepEqual(table.ranges.map(({fromAge, throughAge}) => [fromAge, throughAge]), [[1,15],[15,30],[30,45],[45,60]]);
  const examples = [
    [0, []], [1, ['year']], [15, ['year', 'month']], [30, ['month', 'day']],
    [31, ['day']], [45, ['day', 'hour']], [60, ['hour']], [61, []],
  ];
  for (const [age, positions] of examples) {
    const focus = analyze({ageScheme, age}).ageView.focus;
    assert.deepEqual(focus.candidates.map(row => row.position), positions);
    assert.equal(focus.status, positions.length === 2 ? 'overlapping-source-boundary' :
      positions.length === 1 ? 'within-source-range' : 'outside-source-range');
  }
  const nangwol = analyzePalacePillarPeriods({
    birth, birthBasis, policy: PALACE_PILLAR_PERIODS_VERSION, convention: PALACE_STARS_CONVENTION, age: 31,
  });
  assert.deepEqual(nangwol.focus.candidates.map(row => row.position), ['month']);
});

test('missing hour, provisional chart and comprehensive reuse preserve evidence scope', () => {
  const partial = analyze({birth: date, ageScheme, age: 50});
  assert.equal(partial.status, 'partial');
  assert.equal(partial.stages[3].pillar, null);
  assert.equal(partial.links[1].status, 'missing-pillar');
  assert.deepEqual(partial.ageView.focus.candidates, [{position: 'hour', observationStatus: 'missing-pillar'}]);
  const restricted = analyze({birthBasis: 'provisional-chart', ageScheme, age: 31});
  assert.ok(restricted.stages.every(row => row.status === 'restricted' && !row.pillar && !row.structure));
  assert.ok(restricted.links.every(row => row.relation === null));
  const prepared = analyzeComprehensiveChart({birth, birthBasis, policy: COMPREHENSIVE_CHART_VERSION});
  assert.deepEqual(projectGeunmyohwasil(prepared, {policy, ageScheme, age: 31}), analyze({ageScheme, age: 31}));
});
