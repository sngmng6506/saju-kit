import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeNatalPalaceEvidence, analyzePalaceStars, analyzePalaceTransitTimeline, selectPalaceTransitEvidence,
  PALACE_EVIDENCE_VERSION, PALACE_STARS_CONVENTION, PALACE_STARS_VERSION, PALACE_TRANSIT_TIMELINE_VERSION,
} from 'saju-kit/service';

const chartInput = {
  birth: {y: 2000, m: 2, d: 9, hh: 12, mm: 0}, birthBasis: 'verified-chart',
  convention: PALACE_STARS_CONVENTION,
};
const options = {policy: PALACE_EVIDENCE_VERSION, palaceId: 'day-branch'};
const target = (y, m = 2, d = 15) => ({y, m, d, hh: 12, mm: 0, timeBasis: 'UTC+09:00'});
const natal = overrides => analyzeNatalPalaceEvidence({...chartInput, ...options, ...overrides});
const timeline = (targets, overrides) => analyzePalaceTransitTimeline({
  ...chartInput, policy: PALACE_TRANSIT_TIMELINE_VERSION, targets, ...overrides,
});
const select = (frames, overrides) => selectPalaceTransitEvidence(frames, {...options, transitionIndex: 0, ...overrides});

test('natal palace evidence keeps fixed labels, occupants and source-specific kinship roles distinct', () => {
  const result = natal({kinshipConvention: 'classical-male-chart'});
  assert.equal(result.status, 'observed');
  assert.equal(result.schoolPalace.starName, '정재궁');
  const stars = analyzePalaceStars({...chartInput, policy: PALACE_STARS_VERSION});
  assert.deepEqual(result.schoolPalace.occupants, stars.palaces.find(row => row.id === 'day-branch').occupants);
  assert.equal(result.kinship.scope, 'pillar-position');
  assert.equal(result.kinship.status, 'source-context');
  assert.ok(result.kinship.sources.length > 1);
  for (const source of result.kinship.sources) {
    assert.ok(source.positionRoles.includes('spouse'));
    for (const row of source.primary) {
      assert.ok(row.matchingOccupantIds.every(id => result.schoolPalace.occupants.some(actor => actor.id === id)));
    }
  }
  assert.equal(Object.hasOwn(result, 'birth'), false);
  assert.equal(natal().kinship.status, 'convention-required');
  assert.equal(natal({birthBasis: 'provisional-chart'}).schoolPalace.occupants, null);
  assert.equal(natal({birthBasis: 'provisional-chart'}).status, 'restricted');
  const missingHour = natal({palaceId: 'hour-branch', birth: {y: 2000, m: 2, d: 9}});
  assert.equal(missingHour.status, 'unavailable');
  assert.equal(missingHour.schoolPalace.occupants, null);
  assert.throws(() => natal({palaceId: 'unknown'}), {code: 'palace-evidence-input'});
});

test('transit evidence projects exact contacts and group changes for the requested palace', () => {
  const targets = [target(2023), target(2024)];
  const result = timeline(targets, {includePalaceChanges: true});
  const evidence = select(result, {palaceId: 'year-branch'});
  assert.equal(evidence.annualBasis, 'ipchun');
  assert.deepEqual(evidence.annual.contact,
    result.transitions[0].palaceChanges.annual.changes.find(row => row.palaceId === 'year-branch'));
  const removed = result.frames[0].annual.groupLinks.filter(row => row.palaceIds.includes('year-branch'));
  assert.ok(removed.length);
  assert.deepEqual(evidence.annual.groups, {status: 'compared', added: [], removed});
  assert.deepEqual(evidence, select(timeline(targets), {palaceId: 'year-branch'}));
  assert.deepEqual(evidence.decade.groups, {status: 'unavailable', added: null, removed: null});
  evidence.annual.groups.removed[0].palaceIds.length = 0;
  assert.ok(removed[0].palaceIds.length);
  assert.equal(select(result, {palaceId: 'year-stem'}).annual.groups.status, 'not-applicable');
});

test('transit evidence distinguishes unchanged contacts from missing observations and honors annual basis', () => {
  const sameYear = timeline([target(2024), target(2024, 3)]);
  assert.equal(select(sameYear).annual.contactStatus, 'unchanged');
  const missingHour = timeline([target(2024), target(2024, 3)], {birth: {y: 2000, m: 2, d: 9}});
  const missing = select(missingHour, {palaceId: 'hour-branch'});
  assert.equal(missing.annual.contactStatus, 'unavailable');
  assert.equal(missing.annual.groups.removed, null);
  const seasonal = select(timeline([target(2025, 12, 15), target(2026, 1, 15)], {annualBasis: 'winter-solstice'}));
  assert.equal(seasonal.annualBasis, 'winter-solstice');
  assert.deepEqual([seasonal.before.years.annual, seasonal.after.years.annual], [2025, 2026]);
  assert.throws(() => select(sameYear, {transitionIndex: 1}), {code: 'palace-evidence-transition'});
});
