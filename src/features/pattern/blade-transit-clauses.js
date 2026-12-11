const shorter = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf';
const [a79, a80] = [88, 89].map(page => shorter + '#page=' + page);
const fuller = 'https://upload.wikimedia.org/wikipedia/commons/d/d5/NLC416-13jh002326-46443_%E6%B7%B5%E6%B5%B7%E5%AD%90%E5%B9%B3_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE_%E7%AC%AC2%E5%8D%B7.pdf#page=64';
const commentary = 'https://dao.time.actor/ziping-zhenquan-pingzhu/juan-5';
const sources = [a79, fuller, commentary];

const officer = 'blade-transit-officer';
const killing = 'blade-transit-killing';
const heavyResource = 'blade-transit-heavy-killing-resource-wording';
const mix = 'blade-transit-officer-killing-mix';
const mixDay = 'blade-transit-mix-day-wording';
const wealth = 'blade-transit-wealth-commentary';

export const bladeTransitClaims = [
  {id: officer, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When the blade uses officer, transits helping officer are favorable. With a deeply rooted officer, resource and peers are favorable, but output combining officer is not.', sources},
  {id: killing, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When the blade uses killing that is not very vigorous, transits helping killing are favorable. With very heavy killing, a strong day is favorable and output is not adverse.', sources},
  {id: heavyResource, evidenceGrade: 'B', editionStatus: 'variant-unresolved',
    claim: 'For very heavy killing, both facsimiles group resource with output as not adverse. The commentary groups resource with the favored strong day.', sources,
    readings: [
      {source: a79, text: '運喜身旺。印綬傷食亦不為忌'},
      {source: fuller, text: '運喜身旺。印綬傷食亦不為忌'},
      {source: commentary, text: '運喜身旺印綬，傷食亦不為忌'},
    ]},
  {id: mix, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When the blade has officer and killing both exposed, transits that control are favorable regardless of which is removed, and wealth and officer transits are unfavorable.', sources: [a79, a80, fuller, commentary]},
  {id: mixDay, evidenceGrade: 'B', editionStatus: 'variant-unresolved',
    claim: 'The shorter facsimile and commentary call a strong day also favorable in the mixed context. The fuller facsimile prints punishment instead.', sources: [a80, fuller, commentary],
    readings: [
      {source: a80, text: '身旺亦利'},
      {source: fuller, text: '身旺亦刑'},
      {source: commentary, text: '身旺亦利'},
    ]},
  {id: wealth, evidenceGrade: 'C', editionStatus: 'not-applicable',
    claim: 'Xu Lewu requires output to bridge the blade and wealth, after which wealth transits are favorable.', sources: [commentary]},
];

const DAY = ['peer', 'rob-wealth'];
// Each group must have an arriving actor in the same active scenario.
const rules = [
  {id: 'officer-use-with-wealth-or-officer', natal: 'officerUse', arrivals: ['wealth', 'officer'], reading: 'support',
    claims: [officer], conditions: ['officer-in-use', 'officer-root-not-deep']},
  {id: 'officer-use-deep-root-with-resource-or-day-support', natal: 'officerUse', arrivals: ['resource', ...DAY], reading: 'support',
    claims: [officer], conditions: ['officer-in-use', 'officer-root-deep']},
  {id: 'officer-use-with-output', natal: 'officerUse', arrivals: ['output'], reading: 'caution',
    claims: [officer], conditions: ['officer-in-use', 'output-combines-or-damages-officer']},
  {id: 'killing-use-light-with-wealth-or-killing', natal: 'killingUse', arrivals: ['wealth', 'killing'], reading: 'support',
    claims: [killing], conditions: ['killing-in-use', 'killing-not-vigorous']},
  {id: 'killing-use-heavy-with-day-support', natal: 'killingUse', arrivals: DAY, reading: 'support',
    claims: [killing], conditions: ['killing-in-use', 'killing-very-heavy']},
  {id: 'killing-use-heavy-with-resource', natal: 'killingUse', arrivals: ['resource'], reading: 'not-adverse',
    claims: [killing, heavyResource], conditions: ['killing-in-use', 'killing-very-heavy', 'edition-reading-resolved']},
  {id: 'killing-use-heavy-with-output', natal: 'killingUse', arrivals: ['output'], reading: 'not-adverse',
    claims: [killing], conditions: ['killing-in-use', 'killing-very-heavy']},
  {id: 'mix-with-output', natal: 'officerKillingMix', arrivals: ['output'], reading: 'support',
    claims: [mix], conditions: ['officer-or-killing-removal-context', 'control-effect-resolved']},
  {id: 'mix-with-day-support', natal: 'officerKillingMix', arrivals: DAY, reading: 'support',
    claims: [mix, mixDay], conditions: ['officer-or-killing-removal-context', 'edition-reading-resolved']},
  {id: 'mix-with-wealth-or-officer', natal: 'officerKillingMix', arrivals: ['wealth', 'officer'], reading: 'caution',
    claims: [mix], conditions: ['officer-or-killing-removal-context', 'arrival-interference-effective']},
  {id: 'wealth-through-output-with-wealth', natal: 'wealthUse', arrivals: ['wealth'], reading: 'support',
    claims: [wealth], conditions: ['output-bridges-blade-and-wealth', 'wealth-root-deep']},
];

const tenGodRoles = new Map([
  ['식신', 'output'], ['상관', 'output'], ['정재', 'wealth'], ['편재', 'wealth'], ['정관', 'officer'], ['편관', 'killing'],
  ['정인', 'resource'], ['편인', 'resource'], ['비견', 'peer'], ['겁재', 'rob-wealth'],
]);

export function groupBladeTransitActors(visibleActors) {
  return visibleActors.filter(a => a.scope === 'transit' && tenGodRoles.has(a.tenGod)).map(a => ({
    actorId: a.id, transitLayer: a.transitLayer, role: tenGodRoles.get(a.tenGod),
  }));
}

export function reviewBladeTransitClauses(dayActorId, natalEvidence, arrivals) {
  return rules.flatMap(rule => {
    const evidence = natalEvidence[rule.natal];
    if (!evidence.routeIds.length && !evidence.actorIds.length) return [];
    const arrivalGroup = arrivals.filter(a => rule.arrivals.includes(a.role));
    if (!arrivalGroup.length) return [];
    return [{
      id: rule.id, dayActorId, reading: rule.reading, claimIds: [...rule.claims],
      natalEvidence: [{context: evidence.context, routeIds: [...evidence.routeIds], actorIds: [...evidence.actorIds]}],
      arrivalGroups: [arrivalGroup], conditions: rule.conditions.map(id => ({id, state: 'unresolved'})),
      actualFavorability: null,
    }];
  });
}
