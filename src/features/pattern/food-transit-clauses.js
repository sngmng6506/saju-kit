const shorterFacsimile = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf#page=78';
const fullerFacsimile = 'https://upload.wikimedia.org/wikipedia/commons/d/d5/NLC416-13jh002326-46443_%E6%B7%B5%E6%B5%B7%E5%AD%90%E5%B9%B3_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE_%E7%AC%AC2%E5%8D%B7.pdf#page=57';
const commentary = 'https://dao.time.actor/ziping-zhenquan-pingzhu/juan-5';
const sources = [shorterFacsimile, fullerFacsimile, commentary];

const generationWeight = 'food-transit-generation-weight';
const generationHeavy = 'food-transit-generation-heavy-day-support';
const generationAuthority = 'food-transit-generation-authority';
const killingResource = 'food-transit-killing-resource';
const killingResourceAuthority = 'food-transit-killing-resource-authority';
const killingControl = 'food-transit-killing-without-resource';
const overcontrol = 'food-transit-killing-overcontrol';
const overcontrolAuthority = 'food-transit-killing-overcontrol-authority-commentary';
const vigorousResource = 'food-transit-vigorous-food-with-resource';
const summerWood = 'food-transit-summer-wood-resource-commentary';
const wealthRelease = 'food-transit-resource-released-by-wealth';

export const foodTransitClaims = [
  {id: generationWeight, evidenceGrade: 'B', editionStatus: 'variant-unresolved',
    claim: 'When food generates wealth, the witnesses favor wealth and food transits under different weight conditions.', sources,
    readings: [
      {source: shorterFacsimile, text: '財重食輕，則行財食'},
      {source: fullerFacsimile, text: '財食輕則行財食'},
      {source: commentary, text: '財重食輕，則行財食'},
    ]},
  {id: generationHeavy, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When food generates wealth and both are heavy, the original favors transits that help the day.', sources},
  {id: generationAuthority, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When food generates wealth, officer and killing transits are unfavorable.', sources},
  {id: killingResource, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When food uses killing and resource, the original favors flourishing resource, cautions wealth and favors output when the day is strong.', sources},
  {id: killingResourceAuthority, evidenceGrade: 'B', editionStatus: 'variant-unresolved',
    claim: 'The witnesses differ on whether officer and killing transits are favorable when food uses killing and resource.', sources,
    readings: [
      {source: shorterFacsimile, text: '行官行煞亦不為吉也'},
      {source: fullerFacsimile, text: '行官行煞亦為吉也'},
      {source: commentary, text: '行官行煞，亦為吉也'},
    ]},
  {id: killingControl, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When food carries killing, the original favors resource, favors output when the day is strong and cautions wealth. The commentary opening names food and hurting officer.', sources},
  {id: overcontrol, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When food is too heavy for light killing, resource is most favorable and wealth becomes favorable.', sources},
  {id: overcontrolAuthority, evidenceGrade: 'C', editionStatus: 'not-applicable',
    claim: 'Xu Lewu reads excessive control of killing as needing support for killing and illustrates favorable officer and killing transits.', sources: [commentary]},
  {id: vigorousResource, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When very vigorous food carries resource, wealth is most favorable, output is favorable, resource is most unfavorable and officer and killing are unfavorable.', sources},
  {id: summerWood, evidenceGrade: 'C', editionStatus: 'not-applicable',
    claim: 'Xu Lewu notes that summer wood scorched by vigorous fire may favor resource transits to moisten wood.', sources: [commentary]},
  {id: wealthRelease, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When exposed wealth releases food from resource, flourishing wealth and output are favorable while resource, officer and killing are unfavorable.', sources},
];

// Each group must have an arriving actor in the same active scenario.
const rules = [
  {id: 'generation-with-wealth-or-output', natal: ['generation'], arrivals: [['wealth', 'output']], reading: 'support',
    claims: [generationWeight], conditions: ['generation-weight-reading-resolved', 'generation-weight-satisfied']},
  {id: 'generation-heavy-with-day-support', natal: ['generation'], arrivals: [['peer']], reading: 'support',
    claims: [generationHeavy], conditions: ['food-and-wealth-heavy', 'day-support-effective']},
  {id: 'generation-with-authority', natal: ['generation'], arrivals: [['officer', 'killing']], reading: 'caution',
    claims: [generationAuthority], conditions: ['authority-interference-effective']},
  {id: 'killing-resource-with-resource', natal: ['killingResource'], arrivals: [['resource']], reading: 'support',
    claims: [killingResource], conditions: ['killing-resource-in-use', 'resource-effect-resolved']},
  {id: 'killing-resource-with-wealth', natal: ['killingResource'], arrivals: [['wealth']], reading: 'caution',
    claims: [killingResource], conditions: ['killing-resource-in-use', 'wealth-interference-effective']},
  {id: 'killing-resource-with-output', natal: ['killingResource'], arrivals: [['output']], reading: 'support',
    claims: [killingResource], conditions: ['killing-resource-in-use', 'day-strong']},
  {id: 'killing-resource-with-authority', natal: ['killingResource'], arrivals: [['officer', 'killing']], reading: 'variant-unresolved',
    claims: [killingResourceAuthority], conditions: ['killing-resource-in-use', 'day-strong', 'edition-reading-resolved']},
  {id: 'killing-control-with-resource', natal: ['killingControl'], arrivals: [['resource']], reading: 'support',
    claims: [killingControl], conditions: ['food-controls-killing', 'resource-effect-resolved']},
  {id: 'killing-control-with-output', natal: ['killingControl'], arrivals: [['output']], reading: 'support',
    claims: [killingControl], conditions: ['food-controls-killing', 'day-strong']},
  {id: 'killing-control-with-wealth', natal: ['killingControl'], arrivals: [['wealth']], reading: 'caution',
    claims: [killingControl], conditions: ['food-controls-killing', 'wealth-supply-to-killing-effective']},
  {id: 'killing-overcontrol-with-resource', natal: ['killingControl'], arrivals: [['resource']], reading: 'support',
    claims: [overcontrol], conditions: ['food-heavy', 'killing-light', 'resource-effect-resolved']},
  {id: 'killing-overcontrol-with-wealth', natal: ['killingControl'], arrivals: [['wealth']], reading: 'support',
    claims: [overcontrol], conditions: ['food-heavy', 'killing-light', 'wealth-supply-to-killing-effective']},
  {id: 'killing-overcontrol-with-authority', natal: ['killingControl'], arrivals: [['officer', 'killing']], reading: 'support',
    claims: [overcontrolAuthority], conditions: ['food-heavy', 'killing-light', 'authority-effect-resolved']},
  {id: 'vigorous-food-resource-with-wealth-or-output', natal: ['owl'], arrivals: [['wealth', 'output']], reading: 'support',
    claims: [vigorousResource], conditions: ['food-overly-vigorous', 'arrival-effect-resolved']},
  {id: 'vigorous-food-resource-with-resource-or-authority', natal: ['owl'], arrivals: [['resource', 'officer', 'killing']], reading: 'caution',
    claims: [vigorousResource], conditions: ['food-overly-vigorous', 'arrival-interference-effective']},
  {id: 'summer-wood-with-resource', natal: ['seasonal'], arrivals: [['resource']], reading: 'support',
    claims: [summerWood], conditions: ['summer-heat-dominant', 'climate-need-resolved']},
  {id: 'released-resource-with-wealth-or-output', natal: ['owlRescue'], arrivals: [['wealth', 'output']], reading: 'support',
    claims: [wealthRelease], conditions: ['exposed-wealth-release-effective', 'food-not-overly-vigorous', 'arrival-effect-resolved']},
  {id: 'released-resource-with-resource-or-authority', natal: ['owlRescue'], arrivals: [['resource', 'officer', 'killing']], reading: 'caution',
    claims: [wealthRelease], conditions: ['exposed-wealth-release-effective', 'food-not-overly-vigorous', 'arrival-interference-effective']},
];

const tenGodRoles = new Map([
  ['식신', 'output'], ['상관', 'output'], ['정재', 'wealth'], ['편재', 'wealth'], ['정관', 'officer'], ['편관', 'killing'],
  ['정인', 'resource'], ['편인', 'resource'], ['비견', 'peer'], ['겁재', 'peer'],
]);

export function groupFoodTransitActors(visibleActors) {
  return visibleActors.filter(a => a.scope === 'transit' && tenGodRoles.has(a.tenGod)).map(a => ({
    actorId: a.id, transitLayer: a.transitLayer, role: tenGodRoles.get(a.tenGod),
  }));
}

export function reviewFoodTransitClauses(foodActorId, natalEvidence, arrivals) {
  return rules.flatMap(rule => {
    const natal = rule.natal.map(context => natalEvidence[context]);
    if (natal.some(e => !e.routeIds.length && !e.pathIds.length)) return [];
    const arrivalGroups = rule.arrivals.map(roles => arrivals.filter(a => roles.includes(a.role)));
    if (arrivalGroups.some(group => !group.length)) return [];
    return [{
      id: rule.id, foodActorId, reading: rule.reading, claimIds: [...rule.claims],
      natalEvidence: natal.map(e => ({context: e.context, routeIds: [...e.routeIds], pathIds: [...e.pathIds]})),
      arrivalGroups, conditions: rule.conditions.map(id => ({id, state: 'unresolved'})),
      actualFavorability: null,
    }];
  });
}
