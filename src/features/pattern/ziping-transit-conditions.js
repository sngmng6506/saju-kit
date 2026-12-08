import {analyzeInteractionContext} from '../../core/interaction-context.js';
import {analyzeNatalContext} from '../../core/natal-context.js';
import {tenGodForStem} from '../../core/natal.js';
import {observePatternCandidates} from './candidates.js';

const chapter = 'https://www.donglishuzhai.net/chapter/3722.html';
const roles = {
  wealth: ['편재', '정재'],
  resource: ['편인', '정인'],
  'hurting-officer': ['상관'],
};
const rulesByFamily = {
  officer: [
    {id: 'officer-wealth-visible', category: 'support', requires: ['wealth']},
    {id: 'officer-resource-visible', category: 'support', requires: ['resource']},
    {id: 'officer-hurting-officer-visible', category: 'pressure', requires: ['hurting-officer']},
    {id: 'officer-resource-with-hurting-officer', category: 'recovery', requires: ['hurting-officer', 'resource']},
  ],
};

function observeCondition(rule, occurrences, completeHour, available) {
  if (!available) return {status: 'unresolved', byRole: []};
  const byRole = rule.requires.map(role => ({
    role, occurrences: occurrences.filter(row => roles[role].includes(row.tenGod)),
  }));
  const supported = byRole.every(row => row.occurrences.length > 0);
  return {status: supported ? 'observed' : completeHour ? 'not-observed' : 'unresolved', byRole};
}

function compareCondition(rule, natal, withDecade, completeHour) {
  const before = observeCondition(rule, natal, completeHour, true);
  const after = observeCondition(rule, withDecade, completeHour, withDecade !== null);
  const change = before.status === 'unresolved' || after.status === 'unresolved' ? 'unresolved' :
    before.status === after.status ? 'unchanged' : after.status === 'observed' ? 'appeared' : 'disappeared';
  const addedOccurrences = after.byRole.flatMap(row => row.occurrences.filter(actor => actor.layer === 'daeun'));
  return {id: rule.id, category: rule.category, source: chapter, before, after, change, addedOccurrences,
    conditionConfirmed: null};
}

export function reviewZipingTransitConditions(chart, band, completeHour) {
  const saju = {pillars: chart.pillars};
  const context = analyzeNatalContext({saju});
  const interaction = analyzeInteractionContext({saju});
  const candidates = observePatternCandidates(context, interaction).candidates
    .filter(candidate => Object.hasOwn(rulesByFamily, candidate.family));
  const day = chart.pillars.day.stem;
  const natal = Object.entries(chart.pillars).flatMap(([position, pillar]) =>
    position === 'day' || pillar === null ? [] : [{
      id: 'visible:' + position, layer: 'natal', position, stem: pillar.stem, tenGod: tenGodForStem(day, pillar.stem),
    }]);
  const withDecade = band ? [...natal, {
    id: 'daeun:stem', layer: 'daeun', position: null, stem: band.stem, tenGod: tenGodForStem(day, band.stem),
  }] : null;
  return {
    status: candidates.length ? band ? 'reviewed' : 'unresolved' : completeHour ? 'out-of-scope' : 'unresolved',
    candidates: candidates.map(({id, family, kind, stems}) => ({
      id, family, kind, stems,
      conditions: rulesByFamily[family].map(rule => compareCondition(rule, natal, withDecade, completeHour)),
    })),
    limitations: ['officer-candidates-only', 'visible-stem-screen', 'fixed-natal-candidates',
      'daeun-stem-only', 'candidate-conditions-not-effective-formation-or-recovery'],
  };
}
