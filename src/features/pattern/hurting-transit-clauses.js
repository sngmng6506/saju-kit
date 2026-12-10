const facsimile = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf';
const [a76, a77] = [85, 86].map(page => facsimile + '#page=' + page);
const fuller = 'https://upload.wikimedia.org/wikipedia/commons/d/d5/NLC416-13jh002326-46443_%E6%B7%B5%E6%B5%B7%E5%AD%90%E5%B9%B3_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE_%E7%AC%AC2%E5%8D%B7.pdf#page=62';
const commentary = 'https://dao.time.actor/ziping-zhenquan-pingzhu/juan-5';
const sources = [a76, a77, fuller, commentary];

const wealthWeak = 'hurting-transit-wealth-heavy-light-day';
const wealthStrong = 'hurting-transit-strong-day-light-wealth';
const resource = 'hurting-transit-wearing-resource';
const pair = 'hurting-transit-wealth-resource-weight';
const killingResource = 'hurting-transit-killing-resource';
const killingResourceWording = 'hurting-transit-killing-resource-wording';
const carried = 'hurting-transit-carried-killing';
const carriedRoot = 'hurting-transit-carried-killing-heavy-root';
const officer = 'hurting-transit-officer';

export const hurtingTransitClaims = [
  {id: wealthWeak, evidenceGrade: 'B', editionStatus: 'variant-unresolved',
    claim: 'When hurting officer uses wealth with heavy wealth and a light day, the fuller facsimile and commentary favor resource and peers. The shorter facsimile punctuates the passage differently.', sources: [a76, fuller, commentary],
    readings: [
      {source: a76, text: '財旺身輕則利。印比身強，財淺則喜財運'},
      {source: fuller, text: '財旺身輕，則利印比。身旺財淺，則喜財運'},
      {source: commentary, text: '財旺身輕，則利印比；身強財淺，則喜財運'},
    ]},
  {id: wealthStrong, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When hurting officer uses wealth with a strong day and shallow wealth, wealth transits are favorable and hurting officer is also suitable.', sources: [a76, fuller, commentary]},
  {id: resource, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When hurting officer wears resource, officer and killing are suitable, resource is favorable, output does not obstruct, and wealth is unfavorable.', sources: [a76, fuller, commentary]},
  {id: pair, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When wealth and resource are both used, abundant wealth with resource favors helping resource and abundant resource with wealth favors helping wealth.', sources: [a76, fuller, commentary]},
  {id: killingResource, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When hurting officer uses killing and resource, resource is most favorable, output is also prosperous, mixed officer is not favorable and wealth is dangerous.', sources},
  {id: killingResourceWording, evidenceGrade: 'B', editionStatus: 'variant-unresolved',
    claim: 'The shorter facsimile names wealth and resource as dangerous. The fuller facsimile and commentary name wealth alone.', sources: [a77, fuller, commentary],
    readings: [
      {source: a77, text: '逢財印危'},
      {source: fuller, text: '逢財即危'},
      {source: commentary, text: '逢財即危'},
    ]},
  {id: carried, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When hurting officer carries killing, resource is favorable and wealth unfavorable. With heavy hurting and light killing, resource is favorable and wealth is also favorable.', sources: [a77, fuller, commentary]},
  {id: carriedRoot, evidenceGrade: 'B', editionStatus: 'variant-unresolved',
    claim: 'With heavily rooted killing, output, resource and a strong day are favorable and wealth is unfavorable. The shorter facsimile has wealth instead of the conjunction before the output clause.', sources: [a77, fuller, commentary],
    readings: [
      {source: a77, text: '惟七煞根重，財運喜傷食'},
      {source: fuller, text: '惟七煞根重，則運喜傷食'},
      {source: commentary, text: '惟七煞根重，則運喜傷食'},
    ]},
  {id: officer, evidenceGrade: 'A', editionStatus: 'concordant',
    claim: 'When hurting officer uses officer, wealth and resource are favorable and output is unfavorable. With exposed officer and vigorous wealth and resource, peers and hurting officer may be favorable.', sources: [a77, fuller, commentary]},
];

const DAY = ['peer', 'rob-wealth'];
// Each group must have an arriving actor in the same active scenario.
const rules = [
  {id: 'wealth-use-heavy-wealth-with-resource-or-day-support', natal: 'wealthUse', arrivals: ['resource', ...DAY], reading: 'support',
    claims: [wealthWeak], conditions: ['wealth-heavy', 'day-light', 'edition-reading-resolved']},
  {id: 'wealth-use-strong-day-with-wealth-or-output', natal: 'wealthUse', arrivals: ['wealth', 'output'], reading: 'support',
    claims: [wealthStrong], conditions: ['day-strong', 'wealth-shallow']},
  {id: 'resource-use-with-authority-or-resource', natal: 'resourceUse', arrivals: ['officer', 'killing', 'resource'], reading: 'support',
    claims: [resource], conditions: ['resource-in-use', 'arrival-effect-resolved']},
  {id: 'resource-use-with-output', natal: 'resourceUse', arrivals: ['output'], reading: 'not-adverse',
    claims: [resource], conditions: ['resource-in-use', 'resource-counters-output']},
  {id: 'resource-use-with-wealth', natal: 'resourceUse', arrivals: ['wealth'], reading: 'caution',
    claims: [resource], conditions: ['resource-in-use', 'wealth-interference-effective']},
  {id: 'wealth-resource-heavy-wealth-with-resource', natal: 'wealthResource', arrivals: ['resource'], reading: 'support',
    claims: [pair], conditions: ['wealth-heavy-with-resource', 'wealth-resource-noninterference']},
  {id: 'wealth-resource-heavy-resource-with-wealth', natal: 'wealthResource', arrivals: ['wealth'], reading: 'support',
    claims: [pair], conditions: ['resource-heavy-with-wealth', 'wealth-resource-noninterference']},
  {id: 'killing-resource-with-resource-or-output', natal: 'killingResource', arrivals: ['resource', 'output'], reading: 'support',
    claims: [killingResource], conditions: ['killing-resource-in-use', 'arrival-effect-resolved']},
  {id: 'killing-resource-with-officer', natal: 'killingResource', arrivals: ['officer'], reading: 'caution',
    claims: [killingResource], conditions: ['killing-resource-in-use', 'officer-mixing-effective']},
  {id: 'killing-resource-with-wealth', natal: 'killingResource', arrivals: ['wealth'], reading: 'caution',
    claims: [killingResource, killingResourceWording], conditions: ['killing-resource-in-use', 'wealth-interference-effective']},
  {id: 'carried-killing-with-resource', natal: 'carriedKilling', arrivals: ['resource'], reading: 'support',
    claims: [carried], conditions: ['killing-carried-without-resource-use', 'resource-effect-resolved']},
  {id: 'carried-killing-with-wealth', natal: 'carriedKilling', arrivals: ['wealth'], reading: 'caution',
    claims: [carried], conditions: ['killing-carried-without-resource-use', 'wealth-supply-to-killing-effective']},
  {id: 'carried-light-killing-with-wealth', natal: 'carriedKilling', arrivals: ['wealth'], reading: 'support',
    claims: [carried], conditions: ['hurting-heavy', 'killing-light', 'wealth-supply-to-killing-effective']},
  {id: 'carried-heavy-killing-with-output-resource-or-day-support', natal: 'carriedKilling', arrivals: ['output', 'resource', ...DAY], reading: 'support',
    claims: [carriedRoot], conditions: ['killing-root-heavy', 'edition-reading-resolved', 'arrival-effect-resolved']},
  {id: 'carried-heavy-killing-with-wealth', natal: 'carriedKilling', arrivals: ['wealth'], reading: 'caution',
    claims: [carriedRoot], conditions: ['killing-root-heavy', 'wealth-supply-to-killing-effective']},
  {id: 'officer-use-with-wealth-or-resource', natal: 'officerUse', arrivals: ['wealth', 'resource'], reading: 'support',
    claims: [officer], conditions: ['officer-in-use', 'arrival-effect-resolved']},
  {id: 'officer-use-with-output', natal: 'officerUse', arrivals: ['output'], reading: 'caution',
    claims: [officer], conditions: ['officer-in-use', 'output-interference-effective']},
  {id: 'officer-use-vigorous-aides-with-day-support-or-output', natal: 'officerUse', arrivals: ['output', ...DAY], reading: 'support',
    claims: [officer], conditions: ['officer-exposed', 'wealth-and-resource-vigorous', 'arrival-effect-resolved']},
];

const tenGodRoles = new Map([
  ['식신', 'output'], ['상관', 'output'], ['정재', 'wealth'], ['편재', 'wealth'], ['정관', 'officer'], ['편관', 'killing'],
  ['정인', 'resource'], ['편인', 'resource'], ['비견', 'peer'], ['겁재', 'rob-wealth'],
]);

export function groupHurtingTransitActors(visibleActors) {
  return visibleActors.filter(a => a.scope === 'transit' && tenGodRoles.has(a.tenGod)).map(a => ({
    actorId: a.id, transitLayer: a.transitLayer, role: tenGodRoles.get(a.tenGod),
  }));
}

export function reviewHurtingTransitClauses(hurtingActorId, natalEvidence, arrivals) {
  return rules.flatMap(rule => {
    const evidence = natalEvidence[rule.natal];
    if (!evidence.routeIds.length && !evidence.actorIds.length) return [];
    const arrivalGroup = arrivals.filter(a => rule.arrivals.includes(a.role));
    if (!arrivalGroup.length) return [];
    return [{
      id: rule.id, hurtingActorId, reading: rule.reading, claimIds: [...rule.claims],
      natalEvidence: [{context: evidence.context, routeIds: [...evidence.routeIds], actorIds: [...evidence.actorIds]}],
      arrivalGroups: [arrivalGroup], conditions: rule.conditions.map(id => ({id, state: 'unresolved'})),
      actualFavorability: null,
    }];
  });
}
