const facsimile = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf';
const shorterFirst = facsimile + '#page=81';
const shorterSecond = facsimile + '#page=82';
const fullerFacsimile = 'https://upload.wikimedia.org/wikipedia/commons/d/d5/NLC416-13jh002326-46443_%E6%B7%B5%E6%B5%B7%E5%AD%90%E5%B9%B3_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE_%E7%AC%AC2%E5%8D%B7.pdf#page=59';
const commentary = 'https://dao.time.actor/ziping-zhenquan-pingzhu/juan-5';
const sources = [shorterFirst, fullerFacsimile, commentary];

const controlWeight = 'killing-transit-food-control-weight';
const controlGuard = 'killing-transit-food-control-guards';
const controlCommentary = 'killing-transit-food-control-commentary';
const resourceUse = 'killing-transit-resource-use';
const hurtingDoubt = 'killing-transit-resource-hurting-commentary';
const removal = 'killing-transit-wealth-removes-resource';
const removalWealth = 'killing-transit-wealth-removes-resource-wealth-wording';
const feeding = 'killing-transit-wealth-feeds-light-killing';
const mix = 'killing-transit-officer-mix';

export const killingTransitClaims = [
  {id: controlWeight, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When food controls killing, heavy killing with light food favors food, light killing with heavy food favors killing, and balanced killing and food with a light day favors the day.', sources},
  {id: controlGuard, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When food controls killing, officer mixing is avoided and resource removing food is feared.', sources},
  {id: controlCommentary, evidenceGrade: 'C', editionStatus: 'not-applicable',
    claim: 'Xu Lewu cautions wealth generating heavy killing, and treats officer, resource and wealth as favorable when killing is light and food heavy.', sources: [commentary]},
  {id: resourceUse, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When killing uses resource, wealth is unfavorable, hurting officer is favorable, and resource and a strong day are favorable.', sources,
    readings: [
      {source: shorterFirst, text: '印綬身旺，俱有福地'},
      {source: fullerFacsimile, text: '印綬身旺，俱為福地'},
      {source: commentary, text: '印綬身旺，俱為福地'},
    ]},
  {id: hurtingDoubt, evidenceGrade: 'C', editionStatus: 'not-applicable',
    claim: 'Xu Lewu suspects the hurting-officer clause is corrupt because resource already transforms killing, while allowing output when resource counters it.', sources: [commentary]},
  {id: removal, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When wealth removes resource to preserve food, rob wealth is unfavorable, output is favorable, resource is feared and exposed killing is acceptable.', sources},
  {id: removalWealth, evidenceGrade: 'B', editionStatus: 'variant-unresolved',
    claim: 'The fuller facsimile and commentary favor wealth in this context. The shorter facsimile lacks the wealth character.', sources,
    readings: [
      {source: shorterFirst, text: '傷食皆吉喜怕印'},
      {source: fullerFacsimile, text: '傷食皆吉喜財怕印'},
      {source: commentary, text: '傷食皆吉，喜財怕印'},
    ]},
  {id: feeding, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When wealth helps insufficient killing, sufficient wealth favors food, resource and day support, while insufficient wealth favors flourishing wealth and exposed killing.', sources},
  {id: mix, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When killing carries officer, a light day favors day support and light food favors food. The clearing element and the controller of killing must not be damaged.', sources: [...sources, shorterSecond],
    readings: [
      {source: shorterSecond, text: '莫去取之物'},
      {source: fullerFacsimile, text: '莫去取清之物'},
      {source: commentary, text: '莫去取清之物'},
    ]},
];

const DAY = ['peer', 'rob-wealth'];
// Each group must have an arriving actor in the same active scenario.
const rules = [
  {id: 'food-control-heavy-killing-with-output', natal: 'foodControl', arrivals: ['output'], reading: 'support',
    claims: [controlWeight], conditions: ['killing-heavy', 'food-light']},
  {id: 'food-control-light-killing-with-killing', natal: 'foodControl', arrivals: ['killing'], reading: 'support',
    claims: [controlWeight], conditions: ['killing-light', 'food-heavy']},
  {id: 'food-control-balanced-with-day-support', natal: 'foodControl', arrivals: DAY, reading: 'support',
    claims: [controlWeight], conditions: ['killing-food-balanced', 'day-root-light']},
  {id: 'food-control-with-officer', natal: 'foodControl', arrivals: ['officer'], reading: 'caution',
    claims: [controlGuard], conditions: ['officer-mixing-effective']},
  {id: 'food-control-with-resource', natal: 'foodControl', arrivals: ['resource'], reading: 'caution',
    claims: [controlGuard], conditions: ['resource-removes-food']},
  {id: 'food-control-heavy-killing-with-wealth', natal: 'foodControl', arrivals: ['wealth'], reading: 'caution',
    claims: [controlCommentary], conditions: ['killing-heavy', 'food-light', 'wealth-supply-to-killing-effective']},
  {id: 'food-control-light-killing-with-officer-resource-wealth', natal: 'foodControl', arrivals: ['officer', 'resource', 'wealth'], reading: 'support',
    claims: [controlCommentary], conditions: ['killing-light', 'food-heavy', 'arrival-effect-resolved']},
  {id: 'resource-use-with-wealth', natal: 'resourceUse', arrivals: ['wealth'], reading: 'caution',
    claims: [resourceUse], conditions: ['killing-resource-in-use', 'wealth-interference-effective']},
  {id: 'resource-use-with-output', natal: 'resourceUse', arrivals: ['output'], reading: 'support',
    claims: [resourceUse, hurtingDoubt], conditions: ['killing-resource-in-use', 'hurting-clause-authenticity', 'resource-counters-output']},
  {id: 'resource-use-with-resource-or-day-support', natal: 'resourceUse', arrivals: ['resource', ...DAY], reading: 'support',
    claims: [resourceUse], conditions: ['killing-resource-in-use', 'arrival-effect-resolved']},
  {id: 'wealth-removal-with-rob-wealth', natal: 'wealthRemoval', arrivals: ['rob-wealth'], reading: 'caution',
    claims: [removal], conditions: ['wealth-removes-resource', 'rob-wealth-interference-effective']},
  {id: 'wealth-removal-with-output', natal: 'wealthRemoval', arrivals: ['output'], reading: 'support',
    claims: [removal], conditions: ['wealth-removes-resource', 'output-effect-resolved']},
  {id: 'wealth-removal-with-wealth', natal: 'wealthRemoval', arrivals: ['wealth'], reading: 'support',
    claims: [removalWealth], conditions: ['wealth-removes-resource', 'edition-reading-resolved']},
  {id: 'wealth-removal-with-resource', natal: 'wealthRemoval', arrivals: ['resource'], reading: 'caution',
    claims: [removal], conditions: ['wealth-removes-resource', 'resource-interference-effective']},
  {id: 'wealth-removal-with-killing', natal: 'wealthRemoval', arrivals: ['killing'], reading: 'support',
    claims: [removal], conditions: ['wealth-removes-resource', 'killing-effect-resolved']},
  {id: 'wealth-feeding-sufficient-with-output-resource-or-day-support', natal: 'wealthFeeding', arrivals: ['output', 'resource', ...DAY], reading: 'support',
    claims: [feeding], conditions: ['killing-light', 'wealth-sufficient', 'arrival-effect-resolved']},
  {id: 'wealth-feeding-insufficient-with-wealth-or-killing', natal: 'wealthFeeding', arrivals: ['wealth', 'killing'], reading: 'support',
    claims: [feeding], conditions: ['killing-light', 'wealth-insufficient', 'arrival-effect-resolved']},
  {id: 'officer-mix-with-day-support', natal: 'officerMix', arrivals: DAY, reading: 'support',
    claims: [mix], conditions: ['officer-or-killing-cleared', 'day-light', 'clearing-element-preserved']},
  {id: 'officer-mix-with-output', natal: 'officerMix', arrivals: ['output'], reading: 'support',
    claims: [mix], conditions: ['officer-or-killing-cleared', 'food-light', 'clearing-element-preserved']},
];

const tenGodRoles = new Map([
  ['식신', 'output'], ['상관', 'output'], ['정재', 'wealth'], ['편재', 'wealth'], ['정관', 'officer'], ['편관', 'killing'],
  ['정인', 'resource'], ['편인', 'resource'], ['비견', 'peer'], ['겁재', 'rob-wealth'],
]);

export function groupKillingTransitActors(visibleActors) {
  return visibleActors.filter(a => a.scope === 'transit' && tenGodRoles.has(a.tenGod)).map(a => ({
    actorId: a.id, transitLayer: a.transitLayer, role: tenGodRoles.get(a.tenGod),
  }));
}

export function reviewKillingTransitClauses(killingActorId, natalEvidence, arrivals) {
  return rules.flatMap(rule => {
    const evidence = natalEvidence[rule.natal];
    if (!evidence.routeIds.length && !evidence.pathIds.length && !evidence.actorIds.length) return [];
    const arrivalGroup = arrivals.filter(a => rule.arrivals.includes(a.role));
    if (!arrivalGroup.length) return [];
    return [{
      id: rule.id, killingActorId, reading: rule.reading, claimIds: [...rule.claims],
      natalEvidence: [{context: evidence.context, routeIds: [...evidence.routeIds], pathIds: [...evidence.pathIds], actorIds: [...evidence.actorIds]}],
      arrivalGroups: [arrivalGroup], conditions: rule.conditions.map(id => ({id, state: 'unresolved'})),
      actualFavorability: null,
    }];
  });
}
