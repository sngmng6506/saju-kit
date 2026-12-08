import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeComprehensiveChart, COMPREHENSIVE_CHART_VERSION,
  analyzePalaceRotations, listPalaceRotationSources, projectPalaceRotations,
  PALACE_ROTATIONS_VERSION, PALACE_STARS_CONVENTION,
} from 'saju-kit/service';

const options = {policy: PALACE_ROTATIONS_VERSION, convention: PALACE_STARS_CONVENTION};
const birthBasis = 'verified-chart';
const analyze = birth => analyzePalaceRotations({...options, birth, birthBasis});

test('the 24 printed pairs preserve arrow directions in every grade and source', () => {
  const {tableRows} = listPalaceRotationSources();
  assert.equal(tableRows.length, 24);
  for (const kind of ['same', 'spiral']) {
    for (const grade of [1, 2, 3]) {
      const rows = tableRows.filter(row => row.kind === kind && row.grade === grade);
      const stemArrows = (grade === 1 ? [-1, 1, 1, -1] : [1, -1, 1, -1]).map(sign => sign * grade);
      assert.deepEqual(rows.map(row => row.stemSteps), stemArrows);
      assert.deepEqual(rows.map(row => row.branchSteps), stemArrows.map(steps => kind === 'same' ? steps : -steps));
      const source = kind === 'same' ? 'https://nangwol.com/post/3101' : 'https://nangwol.com/post/3102';
      assert.ok(rows.every(row => row.source === source));
    }
  }
  tableRows[0].left = 'mutated';
  assert.equal(listPalaceRotationSources().tableRows[0].left, '을미');
});

test('all 16 printed examples retain their published grades and expose the unsupported grade', () => {
  const {examples} = listPalaceRotationSources();
  assert.equal(examples.length, 16);
  assert.equal(examples.filter(row => row.status === 'one-pair-signature').length, 14);
  const disputed = examples.find(row => row.id === 'same-example-2-2');
  assert.equal(disputed.grade, 2);
  assert.equal(disputed.status, 'unresolved-grade');
  assert.deepEqual(disputed.pairs, []);
  const multiple = examples.find(row => row.id === 'same-example-1-1');
  assert.equal(multiple.status, 'multiple-pair-signatures');
  assert.equal(multiple.pairs.length, 2);
  const repeated = examples.find(row => row.id === 'spiral-example-3-2');
  assert.equal(repeated.status, 'one-pair-signature');
  assert.deepEqual(repeated.pairs.map(pair => [pair.leftPosition, pair.rightPosition]), [['year','month'],['year','day']]);
});

test('calendar charts match exact printed pairs, nonadjacent positions, and a corroborated grade-four pair', () => {
  const table = analyze({y: 2001, m: 6, d: 7, hh: 14, mm: 0}).matches.find(row =>
    row.leftPosition === 'month' && row.rightPosition === 'hour');
  assert.deepEqual([table.kind, table.grade, table.left, table.right], ['same', 1, '갑오', '을미']);
  assert.ok(table.references.some(ref => ref.kind === 'printed-pair'));
  const gradeFour = analyze({y: 2000, m: 1, d: 12, hh: 22, mm: 0}).matches.find(row =>
    row.leftPosition === 'year' && row.rightPosition === 'hour');
  assert.equal(gradeFour.grade, 4);
  assert.ok(gradeFour.references.some(ref => ref.id === 'same-example-4-1'));
  const spiral = analyze({y: 2001, m: 1, d: 15, hh: 16, mm: 0}).matches.find(row =>
    row.leftPosition === 'month' && row.rightPosition === 'day');
  assert.equal(spiral.kind, 'spiral');
  assert.equal(spiral.stemSteps, -spiral.branchSteps);
});

test('unsupported pairs, missing hour, provisional basis and prepared results remain distinguishable', () => {
  const birth = {y: 2000, m: 1, d: 3, hh: 4, mm: 0};
  const result = analyze(birth);
  assert.ok(result.unresolvedPairs.some(row => row.leftPosition === 'month' && row.rightPosition === 'day' && row.grade === 4));
  assert.equal(analyze({y: 2000, m: 1, d: 3}).status, 'partial');
  const restricted = analyzePalaceRotations({...options, birth, birthBasis: 'provisional-chart'});
  assert.deepEqual([restricted.status, restricted.matches, restricted.unresolvedPairs], ['restricted', [], []]);
  const prepared = analyzeComprehensiveChart({birth, birthBasis, policy: COMPREHENSIVE_CHART_VERSION});
  assert.deepEqual(projectPalaceRotations(prepared, options), result);
});
