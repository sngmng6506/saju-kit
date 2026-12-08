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
  assert.equal(result.conditionReview.status, 'out-of-scope');
  assert.deepEqual(result.conditionReview.candidates, []);
  assert.equal(result.status, 'diagnostic');
  assert.equal(result.sourceCase, 'ding-chen-ren');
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

test('Ren/Hai with visible Ji records wood group completion and visible Geng/Xin evidence', () => {
  const result = analyze({birth: {y: 1991, m: 11, d: 8, hh: 20, mm: 0}, target: target(2061)});
  assert.equal(result.status, 'diagnostic');
  assert.equal(result.sourceCase, 'ren-hai-ji');
  assert.equal(result.reviews.formation.status, 'out-of-scope');
  assert.deepEqual(result.jianlu.natal.jiPositions, ['month']);
  const {change, counterevidence} = result.jianlu.reviews;
  assert.equal(change.status, 'observed');
  assert.deepEqual(change.evidence.natalOccurrences, [
    {position: 'year', branch: '미'}, {position: 'month', branch: '해'},
  ]);
  assert.deepEqual(change.evidence.unobservedBefore, ['묘']);
  assert.deepEqual(change.evidence.unobservedAfter, []);
  assert.equal(counterevidence.status, 'observed');
  assert.deepEqual(counterevidence.evidence.metals.map(row => [row.stem, row.visiblePositions]), [
    ['경', ['hour']], ['신', ['year']],
  ]);
  assert.equal(counterevidence.evidence.exceptionConfirmed, null);
  assert.equal(result.actualPatternChange, null);
});

test('Jianlu separates one visible metal, hidden-only metal and no observed metal', () => {
  const cases = [
    [{y: 1967, m: 11, d: 14, hh: 18, mm: 0}, 2038, 'unresolved', 1],
    [{y: 1963, m: 11, d: 15, hh: 18, mm: 0}, 1994, 'unresolved', 0],
    [{y: 1966, m: 11, d: 19, hh: 6, mm: 0}, 2041, 'not-observed', 0],
  ];
  for (const [birth, year, status, visibleCount] of cases) {
    const {jianlu} = analyze({birth, target: target(year)});
    assert.equal(jianlu.reviews.change.status, 'observed');
    const review = jianlu.reviews.counterevidence;
    assert.equal(review.status, status);
    assert.equal(review.evidence.metals.filter(row => row.visiblePositions.length).length, visibleCount);
  }
});

test('Jianlu only counts wood group completion attributable to the decade', () => {
  for (const [birth, year, missing] of [
    [{y: 1962, m: 11, d: 10, hh: 18, mm: 0}, 2000, ['묘', '미']],
    [{y: 1979, m: 11, d: 11, hh: 6, mm: 0}, 2009, []],
  ]) {
    const {jianlu} = analyze({birth, target: target(year)});
    assert.equal(jianlu.reviews.change.status, 'not-observed');
    assert.deepEqual(jianlu.reviews.change.evidence.unobservedBefore, missing);
    assert.equal(jianlu.reviews.counterevidence.status, 'not-observed');
  }
  const missingJi = analyze({birth: {y: 1963, m: 11, d: 15}, target: target(1994)});
  assert.equal(missingJi.status, 'partial');
  assert.equal(missingJi.jianlu.natal.matchesSourceCase, null);
  assert.equal(missingJi.jianlu.reviews.change.status, 'unresolved');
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
  assert.deepEqual([provisional.status, provisional.natal, provisional.reviews, provisional.conditionReview],
    ['restricted', null, null, null]);
  assert.throws(() => analyze({target: target(1950)}), {code: 'temporal-before-birth'});
  assert.throws(() => analyze({targets: [target(2000)]}), {code: 'ziping-transit-pattern-input'});
});

const conditionChanges = result => Object.fromEntries(result.conditionReview.candidates[0].conditions
  .map(row => [row.id, row.change]));

test('officer candidates compare wealth, resource and hurting-officer conditions before and after the decade', () => {
  const recovered = analyze({birth: {y: 1961, m: 10, d: 27, hh: 12, mm: 0}, target: target(1996)});
  assert.equal(recovered.sourceCase, null);
  assert.equal(recovered.daeun.band.text, '갑오');
  assert.equal(recovered.conditionReview.status, 'reviewed');
  assert.deepEqual(recovered.conditionReview.candidates.map(row => [row.id, row.family]), [
    ['principal:무', 'officer'], ['projected:무', 'officer'],
  ]);
  assert.deepEqual(conditionChanges(recovered), {
    'officer-wealth-visible': 'unchanged', 'officer-resource-visible': 'unchanged',
    'officer-hurting-officer-visible': 'appeared', 'officer-resource-with-hurting-officer': 'appeared',
  });
  const recovery = recovered.conditionReview.candidates[0].conditions[3];
  assert.deepEqual(recovery.addedOccurrences.map(row => [row.layer, row.stem, row.tenGod]), [['daeun', '갑', '상관']]);
  assert.equal(recovery.conditionConfirmed, null);

  const pressured = analyze({birth: {y: 1967, m: 5, d: 27, hh: 12, mm: 0}, target: target(2002)});
  assert.deepEqual(conditionChanges(pressured), {
    'officer-wealth-visible': 'unchanged', 'officer-resource-visible': 'unchanged',
    'officer-hurting-officer-visible': 'appeared', 'officer-resource-with-hurting-officer': 'unchanged',
  });
});

test('officer condition comparisons stay unresolved without the hour or the decade', () => {
  const hourless = analyze({birth: {y: 1961, m: 10, d: 27}, target: target(1996)});
  const noDecade = analyze({birth: {y: 1961, m: 10, d: 27, hh: 12, mm: 0}, gender: undefined, target: target(1996)});
  for (const result of [hourless, noDecade]) {
    assert.equal(result.conditionReview.status, 'unresolved');
    assert.equal(conditionChanges(result)['officer-resource-visible'], 'unresolved');
  }
  const [wealth, resource] = hourless.conditionReview.candidates[0].conditions;
  assert.deepEqual([wealth.before.status, resource.before.status], ['unresolved', 'observed']);
});
