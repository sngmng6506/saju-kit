const shorterFacsimile = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf#page=75';
const fullerFacsimile = 'https://upload.wikimedia.org/wikipedia/commons/d/d5/NLC416-13jh002326-46443_%E6%B7%B5%E6%B5%B7%E5%AD%90%E5%B9%B3_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE_%E7%AC%AC2%E5%8D%B7.pdf#page=55';
const collatedText = 'https://www.donglishuzhai.net/chapter/3749.html';
const commentary = 'https://dao.time.actor/ziping-zhenquan-pingzhu/juan-4';
const sources = [shorterFacsimile, fullerFacsimile, collatedText];

const usingOutput = 'resource-transit-using-output';
const usingKilling = 'resource-transit-using-killing-output';
const usingBoth = 'resource-transit-using-killing-with-output';
const existingWealth = 'resource-transit-existing-wealth';
const relativeWeight = 'resource-transit-wealth-relative-weight';
const mixed = 'resource-transit-officer-killing-mixed';
const lightResource = 'resource-transit-light-resource-using-output';

export const resourceTransitSourceAudit = {
  schoolAgreement: 'not-audited',
  claims: [
    {id: usingOutput, evidenceGrade: 'B', editionStatus: 'variant-unresolved',
      claim: 'The fuller passage distinguishes wealth, output, officer and killing when output is used. The shorter witness omits this passage.', sources},
    {id: usingKilling, evidenceGrade: 'B', editionStatus: 'variant-unresolved',
      claim: 'The fuller passage favors output when killing is used. The shorter witness omits this passage.', sources},
    {id: usingBoth, evidenceGrade: 'B', editionStatus: 'variant-unresolved',
      claim: 'The fuller passage favors resource and output and cautions against officer and wealth when killing is used with output. The shorter witness lacks the context opening.', sources},
    {id: existingWealth, evidenceGrade: 'B', editionStatus: 'variant-unresolved',
      claim: 'The witnesses differ between abundant resource and resource meeting wealth in general.', sources: [...sources, commentary],
      readings: [
        {source: shorterFacsimile, text: '印多遇財'},
        {source: fullerFacsimile, text: '印多遇財'},
        {source: commentary, text: '印綬遇財'},
      ]},
    {id: relativeWeight, evidenceGrade: 'C', editionStatus: 'not-applicable',
      claim: 'Xu distinguishes light resource needing preservation from heavy resource that wealth may moderate.', sources: [commentary]},
    {id: mixed, evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original favors output with exposed officer and killing, and cautions when officer or killing reappears with wealth.', sources},
    {id: lightResource, evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original cautions against wealth when using output and resource is light.', sources},
  ],
};

// Each group must have an arriving actor in the same active scenario.
const rules = [
  {id: 'output-use-with-wealth', natal: ['output'], arrivals: [['wealth']], reading: 'support',
    claims: [usingOutput], conditions: ['natal-output-in-use', 'resource-preserved', 'wealth-effect-resolved']},
  {id: 'output-use-with-output', natal: ['output'], arrivals: [['output']], reading: 'support',
    claims: [usingOutput], conditions: ['natal-output-in-use', 'output-release-effective']},
  {id: 'output-use-with-officer', natal: ['output'], arrivals: [['officer']], reading: 'caution',
    claims: [usingOutput], conditions: ['natal-output-in-use', 'officer-interference-effective']},
  {id: 'output-use-with-killing', natal: ['output'], arrivals: [['killing']], reading: 'support',
    claims: [usingOutput], conditions: ['natal-output-in-use', 'killing-role-resolved']},
  {id: 'light-resource-output-use-with-wealth', natal: ['output'], arrivals: [['wealth']], reading: 'caution',
    claims: [lightResource], conditions: ['natal-output-in-use', 'resource-light', 'wealth-interference-effective']},
  {id: 'killing-use-with-output', natal: ['killing'], arrivals: [['output']], reading: 'support',
    claims: [usingKilling], conditions: ['natal-killing-in-use', 'arriving-output-role-resolved']},
  {id: 'killing-and-output-with-resource-or-output', natal: ['killing', 'output'], arrivals: [['resource', 'output']], reading: 'support',
    claims: [usingBoth], conditions: ['natal-killing-and-output-in-use', 'resource-or-output-effect-resolved']},
  {id: 'killing-and-output-with-officer-or-wealth', natal: ['killing', 'output'], arrivals: [['officer', 'wealth']], reading: 'caution',
    claims: [usingBoth], conditions: ['natal-killing-and-output-in-use', 'interference-effective']},
  {id: 'wealth-context-with-peer-officer-or-resource', natal: ['wealth'], arrivals: [['rob-wealth', 'officer', 'resource']], reading: 'support',
    claims: [existingWealth, relativeWeight], conditions: ['resource-wealth-relative-weight-resolved', 'resource-preserved', 'arrival-effect-resolved']},
  {id: 'wealth-context-with-wealth', natal: ['wealth'], arrivals: [['wealth']], reading: 'caution',
    claims: [existingWealth, relativeWeight], conditions: ['resource-wealth-relative-weight-resolved', 'wealth-interference-effective']},
  {id: 'heavy-resource-wealth-moderation', natal: ['wealth'], arrivals: [['wealth']], reading: 'support',
    claims: [relativeWeight], conditions: ['resource-heavy', 'wealth-light', 'wealth-regulation-effective', 'needed-resource-preserved']},
  {id: 'mixed-officer-and-killing-with-output', natal: ['officer', 'killing'], arrivals: [['output']], reading: 'support',
    claims: [mixed], conditions: ['officer-killing-context-effective', 'output-effect-resolved']},
  {id: 'mixed-officer-and-killing-with-authority-and-wealth', natal: ['officer', 'killing'], arrivals: [['officer', 'killing'], ['wealth']], reading: 'caution',
    claims: [mixed], conditions: ['officer-killing-context-effective', 'coincident-interference-effective']},
];

const tenGodRoles = new Map([
  ['식신', 'output'], ['상관', 'output'], ['정재', 'wealth'], ['편재', 'wealth'],
  ['정관', 'officer'], ['편관', 'killing'], ['정인', 'resource'], ['편인', 'resource'], ['겁재', 'rob-wealth'],
]);

export function groupResourceTransitActors(visibleActors) {
  return visibleActors.filter(a => a.scope === 'transit' && tenGodRoles.has(a.tenGod)).map(a => ({
    actorId: a.id, transitLayer: a.transitLayer, role: tenGodRoles.get(a.tenGod),
  }));
}

export function reviewResourceTransitClauses(resourceActorId, natalEvidence, arrivals) {
  return rules.flatMap(rule => {
    const natal = rule.natal.map(role => natalEvidence[role]);
    if (natal.some(e => !e.routeIds.length && !e.actionIds.length)) return [];
    const arrivalGroups = rule.arrivals.map(roles => arrivals.filter(a => roles.includes(a.role)));
    if (arrivalGroups.some(group => !group.length)) return [];
    return [{
      id: rule.id, resourceActorId, reading: rule.reading, claimIds: [...rule.claims],
      natalEvidence: natal.map(e => ({role: e.role, actionIds: [...e.actionIds], routeIds: [...e.routeIds]})),
      arrivalGroups, conditions: rule.conditions.map(id => ({id, state: 'unresolved'})),
      actualFavorability: null,
    }];
  });
}
