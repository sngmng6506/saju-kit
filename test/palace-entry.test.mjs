import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit/calendar';
import {
  analyzeComprehensiveChart, COMPREHENSIVE_CHART_VERSION,
  analyzePalaceEntry, listPalaceEntrySituations, projectPalaceEntry,
  PALACE_ENTRY_VERSION, PALACE_STARS_CONVENTION,
} from 'saju-kit/service';

const options = {policy: PALACE_ENTRY_VERSION, convention: PALACE_STARS_CONVENTION};
const birthBasis = 'verified-chart';
// Matching civil inputs generated for the printed pillars, not the subjects' dates.
// Minutes are :30 so the fixed 30-minute Korean hour correction keeps the printed hour.
const jumpBirth = {y: 2072, m: 1, d: 2, hh: 13, mm: 30};
const approachBirth = {y: 1965, m: 8, d: 15, hh: 21, mm: 30};

test('source example 3094 preserves the distinction between transfer and jump', () => {
  assert.deepEqual(Object.values(getSaju(jumpBirth).pillars).map(p => p.text), ['신묘', '경자', '정축', '정미']);
  const month = analyzePalaceEntry({...options, birth: jumpBirth, birthBasis, palaceId: 'month-stem'});
  assert.equal(month.entry.actor.schoolTenGod, '정재');
  assert.equal(month.transfer.palaceId, 'month-branch');
  assert.ok(month.transfer.occupants.some(a => a.stem === '계' && a.schoolTenGod === '편관'));
  assert.equal(month.jump.palaceId, 'day-branch');
  assert.deepEqual(month.jump.occupants.map(a => a.stem).sort(), ['계', '기', '신']);
  assert.equal(month.entry.basis, 'caller-selected-palace');
  const year = analyzePalaceEntry({...options, birth: jumpBirth, birthBasis, palaceId: 'year-stem'});
  assert.equal(year.jump.palaceId, 'year-stem');
  assert.equal(year.jump.samePalace, true);
  assert.equal(year.transfer.palaceId, 'year-branch');
});

test('source example 3095 keeps both cited branch alternatives explicit', () => {
  assert.deepEqual(Object.values(getSaju(approachBirth).pillars).map(p => p.text), ['을사', '갑신', '신축', '기해']);
  const input = {...options, birth: approachBirth, birthBasis, palaceId: 'day-branch'};
  const unresolved = analyzePalaceEntry(input);
  assert.equal(unresolved.status, 'unresolved');
  assert.equal(unresolved.jump, null);
  assert.equal(unresolved.entry.actor, null);
  assert.equal(unresolved.transfer.palaceId, 'day-stem');
  assert.equal(unresolved.transfer.occupants[0].schoolTenGod, '겁재');
  assert.equal(unresolved.transfer.occupants[0].canonicalTenGod, '비견');
  const yin = analyzePalaceEntry({...input, actorId: 'hidden:day:기'});
  const food = analyzePalaceEntry({...input, actorId: 'hidden:day:계'});
  assert.equal(yin.jump.palaceId, 'hour-stem');
  assert.equal(food.jump.palaceId, 'month-stem');
  assert.equal(yin.actualOutcome, null);
  assert.throws(() => analyzePalaceEntry({...input, actorId: 'visible:month'}), {code: 'palace-entry-actor'});
});

test('only source-listed situations resolve automatically to entry palaces', () => {
  const input = {...options, birth: approachBirth, birthBasis};
  const catalog = listPalaceEntrySituations();
  assert.deepEqual(catalog.map(row => [row.star, row.palaceId]), [
    ['상관', 'hour-branch'], ['정재', 'day-branch'], ['식신', 'month-stem'], ['정인', 'year-branch'],
    ['정관', 'month-branch'], ['편재', 'year-stem'], ['편관', 'month-branch'], ['편인', 'hour-stem'],
  ]);
  for (const situation of catalog) {
    const result = analyzePalaceEntry({...input, situationId: situation.id});
    assert.deepEqual(result.entry.situation, situation);
    assert.equal(result.entry.palaceId, situation.palaceId);
  }
  catalog[0].label = 'mutated';
  const first = analyzePalaceEntry({...input, situationId: 'want-to-win'});
  first.entry.situation.label = 'also mutated';
  assert.notEqual(listPalaceEntrySituations()[0].label, 'also mutated');
  assert.throws(() => analyzePalaceEntry({...input, situationId: 'unsourced'}), {code: 'palace-entry-situation'});
  assert.throws(() => analyzePalaceEntry({...input, situationId: 'want-to-win', palaceId: 'hour-branch'}), {code: 'palace-entry-input'});
});

test('missing hour and provisional basis restrict observations; prepared projection agrees', () => {
  const scenario = {...options, situationId: 'feel-solitary'};
  const restricted = analyzePalaceEntry({...scenario, birth: approachBirth, birthBasis: 'provisional-chart'});
  const {y, m, d} = approachBirth;
  const unavailable = analyzePalaceEntry({...scenario, birth: {y, m, d}, birthBasis});
  assert.equal(restricted.status, 'restricted');
  assert.equal(unavailable.status, 'unavailable');
  for (const result of [restricted, unavailable]) {
    assert.deepEqual(result.entry.occupants, []);
    assert.equal(result.jump, null);
    assert.equal(result.transfer, null);
  }
  const comprehensive = analyzeComprehensiveChart({
    birth: approachBirth, birthBasis, policy: COMPREHENSIVE_CHART_VERSION,
  });
  assert.deepEqual(projectPalaceEntry(comprehensive, scenario), analyzePalaceEntry({...scenario, birth: approachBirth, birthBasis}));
});
