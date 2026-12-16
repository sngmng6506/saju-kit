import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit/calendar';
import {analyzeNatalRelations} from 'saju-kit/natal';
import {
  analyzeComprehensiveChart, COMPREHENSIVE_CHART_VERSION,
  analyzePalaceChanges, projectPalaceChanges, PALACE_CHANGES_VERSION, PALACE_STARS_CONVENTION,
} from 'saju-kit/service';

const options = {policy: PALACE_CHANGES_VERSION, convention: PALACE_STARS_CONVENTION};
const birthBasis = 'verified-chart';
const analyze = birth => analyzePalaceChanges({...options, birth, birthBasis});

test('the three explicit stem-combination rules add the cited star to the original palace', () => {
  const fixtures = [
    [{y: 2000, m: 11, d: 3, hh: 0, mm: 0}, 'year-stem', '편재', '정재'],
    [{y: 2000, m: 1, d: 4, hh: 0, mm: 0}, 'month-stem', '식신', '상관'],
    [{y: 2000, m: 1, d: 1, hh: 21, mm: 30}, 'hour-stem', '편인', '정인'],
  ];
  for (const [birth, palaceId, baseStar, additionalStar] of fixtures) {
    const result = analyze(birth);
    const row = result.changes.find(change => change.palaceId === palaceId);
    assert.ok(row);
    assert.deepEqual([row.baseStar, row.additionalStar], [baseStar, additionalStar]);
    assert.equal(row.source, 'https://nangwol.com/post/3097');
    assert.equal(row.effectConfirmed, null);
    const pair = analyzeNatalRelations({saju: getSaju(birth)}).pairs.find(p =>
      [p.left, p.right].includes('day') && [p.left, p.right].includes(row.evidence.otherPosition));
    assert.deepEqual(row.evidence.signal, pair.stemSignals[0]);
    assert.equal(row.evidence.adjacent, pair.adjacent);
  }
});

test('year and month branch clashes match the explicit day branch rules', () => {
  const cases = [
    [{y: 2000, m: 1, d: 4, hh: 0, mm: 0}, 'year-branch', '정인', '편인'],
    [{y: 2000, m: 1, d: 1, hh: 0, mm: 0}, 'month-branch', '정관', '편관'],
  ];
  for (const [birth, palace, baseStar, additionalStar] of cases) {
    const row = analyze(birth).changes.find(item => item.palaceId === palace);
    assert.deepEqual([row.baseStar, row.additionalStar], [baseStar, additionalStar]);
    assert.equal(row.evidence.anchor, getSaju(birth).pillars.day.branch);
    assert.equal(row.evidence.signal.type, 'branch.clash');
    assert.equal(row.source, 'https://nangwol.com/post/3098');
  }
});

test('an observed hour branch clash retains both references and stays unresolved', () => {
  const result = analyze({y: 2000, m: 1, d: 1, hh: 0, mm: 0});
  const hour = result.reviews.find(row => row.palaceId === 'hour-branch');
  assert.equal(hour.status, 'unresolved-source');
  assert.equal(hour.sourceAdditionalStar, '식신');
  assert.equal(hour.evidence.signal.type, 'branch.clash');
  assert.equal(hour.competingSource, 'https://nangwol.com/post/3099');
  assert.ok(result.changes.every(row => row.palaceId !== 'hour-branch'));
});

test('no applicable rule, unknown hour and provisional chart have distinct responses', () => {
  const birth = {y: 2000, m: 2, d: 1, hh: 9, mm: 0};
  const result = analyze(birth);
  assert.equal(result.status, 'no-applicable-source-rule');
  assert.deepEqual(result.changes, []);
  const partial = analyze({y: birth.y, m: birth.m, d: birth.d});
  assert.equal(partial.status, 'partial');
  assert.ok(partial.reviews.filter(row => row.palaceId.startsWith('hour-')).every(row => row.status === 'unavailable'));
  const restricted = analyzePalaceChanges({...options, birth, birthBasis: 'provisional-chart'});
  assert.deepEqual([restricted.status, restricted.reviews, restricted.changes], ['restricted', [], []]);
  const comprehensive = analyzeComprehensiveChart({birth, birthBasis, policy: COMPREHENSIVE_CHART_VERSION});
  assert.deepEqual(projectPalaceChanges(comprehensive, options), result);
  assert.throws(() => analyzePalaceChanges({...options, birth, birthBasis, target: {}}), {code: 'palace-changes-input'});
});
