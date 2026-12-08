import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {STEMS, BRANCHES, mod} from '../../core/ganji.js';
import {validateNatalPillars} from '../../core/natal.js';
import {COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';
import {PALACE_STARS_CONVENTION} from './palace-stars-v1.js';

export const PALACE_ROTATIONS_VERSION = 'palace-rotations-v1-preview';

const SAME_SOURCE = 'https://nangwol.com/post/3101';
const SPIRAL_SOURCE = 'https://nangwol.com/post/3102';
const positions = ['year', 'month', 'day', 'hour'];
const bases = ['verified-chart', 'provisional-chart'];

// Exact pillar pairs in the source's printed left-to-right order.
// Rows are grouped under the printed grade columns 1–3.
const tables = {
  same: [
    ['을미 갑오', '무오 기미', '계사 갑오', '임신 신미'],
    ['정사 기미', '경진 무인', '을미 정유', '갑신 임오'],
    ['신축 갑진', '병자 계유', '정묘 경오', '임인 기해'],
  ],
  spiral: [
    ['을사 갑오', '무인 기축', '계축 갑자', '임진 신사'],
    ['정축 기해', '경진 무오', '을유 정미', '갑인 임진'],
    ['신해 갑신', '병자 계묘', '정사 경인', '임술 기축'],
  ],
};

// The grade/example table on page 3102 prints hour, day, month, year.
// It gives chart-level labels, not annotations on individual pairs.
const workedCharts = {
  spiral: [
    ['갑자 계축 갑오 병신', '계묘 임진 정축 기유'],
    ['병인 갑진 경인 병신', '갑자 무인 병진 계해'],
    ['갑진 정축 계미 을사', '갑오 병인 병인 기해'],
    ['계유 갑오 무인 을묘', '신사 을축 임진 병신'],
  ],
  same: [
    ['을축 갑자 갑인 계해', '임인 정사 병진 무술'],
    ['계유 기축 신묘 병신', '갑진 임자 경진 을미'],
    ['을미 병진 을사 임인', '무신 정미 갑진 임진'],
    ['을유 을해 기묘 을사', '임오 경진 병자 기유'],
  ],
};

function pillar(text) {
  const [stem, branch] = text;
  return {stem, branch, text};
}

function cycleSteps(cycle, from, to) {
  const delta = mod(cycle.indexOf(to) - cycle.indexOf(from), cycle.length);
  return delta > cycle.length / 2 ? delta - cycle.length : delta;
}

function pairDirections(left, right) {
  const stemSteps = cycleSteps(STEMS, left.stem, right.stem);
  const branchSteps = cycleSteps(BRANCHES, left.branch, right.branch);
  const grade = Math.abs(stemSteps);
  if (grade < 1 || grade > 4 || grade !== Math.abs(branchSteps)) return null;
  return {
    kind: Math.sign(stemSteps) === Math.sign(branchSteps) ? 'same' : 'spiral',
    grade, stemSteps, branchSteps,
  };
}

function candidatePairs(pillars) {
  const pairs = [];
  for (const [index, leftPosition] of positions.entries()) {
    const left = pillars[leftPosition];
    if (!left) continue;
    for (const rightPosition of positions.slice(index + 1)) {
      const right = pillars[rightPosition];
      if (!right) continue;
      const directions = pairDirections(left, right);
      if (directions) pairs.push({leftPosition, rightPosition, left: left.text, right: right.text, ...directions});
    }
  }
  return pairs;
}

const signature = (left, right) => [left, right].sort().join(' ');
const tableRows = Object.entries(tables).flatMap(([kind, grades]) =>
  grades.flatMap((rows, column) => rows.map((text, row) => {
    const [left, right] = text.split(' ');
    const grade = column + 1;
    const direction = pairDirections(pillar(left), pillar(right));
    if (direction?.kind !== kind || direction.grade !== grade) throw Error('Invalid palace rotation source row');
    return {
      id: kind + '-table-' + grade + '-' + (row + 1), left, right, ...direction,
      source: kind === 'same' ? SAME_SOURCE : SPIRAL_SOURCE,
    };
  })));

const examples = Object.entries(workedCharts).flatMap(([kind, grades]) =>
  grades.flatMap((charts, column) => charts.map((text, row) => {
    const grade = column + 1;
    const pillars = Object.fromEntries(text.split(' ').reverse().map((value, i) => [positions[i], pillar(value)]));
    const pairs = candidatePairs(pillars).filter(pair => pair.kind === kind && pair.grade === grade);
    const signatures = new Set(pairs.map(pair => signature(pair.left, pair.right)));
    const status = signatures.size === 0 ? 'unresolved-grade' :
      signatures.size === 1 ? 'one-pair-signature' : 'multiple-pair-signatures';
    return {id: kind + '-example-' + grade + '-' + (row + 1), kind, grade, pillars, pairs, status, source: SPIRAL_SOURCE};
  })));

const index = new Map();
function addReference(left, right, evidence) {
  const key = signature(left, right);
  const references = index.get(key) ?? [];
  references.push(evidence);
  index.set(key, references);
}
for (const row of tableRows) addReference(row.left, row.right, {kind: 'printed-pair', id: row.id, source: row.source});
for (const example of examples.filter(row => row.status === 'one-pair-signature')) {
  const [{left, right}] = example.pairs;
  addReference(left, right, {kind: 'unique-pair-in-printed-example', id: example.id, source: example.source});
}

export function listPalaceRotationSources() {
  return structuredClone({tableRows, examples});
}

function requirePolicy(input) {
  if (!input || input.policy !== PALACE_ROTATIONS_VERSION || input.convention !== PALACE_STARS_CONVENTION ||
      input.target !== undefined || input.targets !== undefined) {
    throw new SajuError('palace-rotations-input', '순전·선전 정책과 팔궁 배속 관례를 지정해 주세요.');
  }
}

function projectRotations(chart, birthBasis) {
  const pillars = validateNatalPillars(chart);
  const completeHour = pillars.hour !== null;
  const base = {
    version: PALACE_ROTATIONS_VERSION, convention: PALACE_STARS_CONVENTION, completeHour,
    selectionAuthority: false, actualOutcome: null,
    limitations: ['nangwol-exposition-of-ha-and-jin', 'printed-pairs-and-unique-example-pairs-only',
      'grade-describes-steps-not-intensity', 'no-trait-health-or-event-inference'],
  };
  if (birthBasis === 'provisional-chart') {
    return {...base, status: 'restricted', matches: [], unresolvedPairs: [], sourceExamples: []};
  }
  const matches = [], unresolvedPairs = [];
  for (const pair of candidatePairs(pillars)) {
    const references = index.get(signature(pair.left, pair.right));
    if (references) matches.push({...pair, references: structuredClone(references)});
    else unresolvedPairs.push({...pair, reason: 'pair-not-attested-in-reviewed-tables-or-unambiguous-example'});
  }
  const sourceExamples = examples.filter(example => positions.every(position =>
    example.pillars[position].text === pillars[position]?.text)).map(({pillars: listed, ...example}) => structuredClone(example));
  const status = !completeHour ? 'partial' : matches.length ? 'matched' :
    unresolvedPairs.length || sourceExamples.some(row => row.status !== 'one-pair-signature') ? 'unresolved' : 'no-match';
  return {...base, status, matches, unresolvedPairs, sourceExamples};
}

export function analyzePalaceRotations(input) {
  requirePolicy(input);
  if (!input.birth || typeof input.birth !== 'object' || Array.isArray(input.birth) || !bases.includes(input.birthBasis)) {
    throw new SajuError('palace-rotations-input', '출생 정보와 원국 확인 상태를 지정해 주세요.');
  }
  return projectRotations(getSaju(input.birth), input.birthBasis);
}

export function projectPalaceRotations(result, input) {
  requirePolicy(input);
  if (result?.version !== COMPREHENSIVE_CHART_VERSION || !bases.includes(result.birthBasis)) {
    throw new SajuError('palace-rotations-input', '기존 종합 명식 결과가 필요합니다.');
  }
  return projectRotations({pillars: result.modules?.unified?.chart?.pillars}, result.birthBasis);
}
