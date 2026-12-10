import {groupKillingTransitActors, killingTransitClaims, reviewKillingTransitClauses} from './killing-transit-clauses.js';

const facsimile = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf';
const fullerFacsimile = 'https://upload.wikimedia.org/wikipedia/commons/d/d5/NLC416-13jh002326-46443_%E6%B7%B5%E6%B5%B7%E5%AD%90%E5%B9%B3_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE_%E7%AC%AC2%E5%8D%B7.pdf#page=58';
const commentary = 'https://dao.time.actor/ziping-zhenquan-pingzhu/juan-5';
const firstPage = facsimile + '#page=79';
const secondPage = facsimile + '#page=80';
const sources = [firstPage, fullerFacsimile, commentary];
const natalPositionOrder = ['year', 'month', 'day', 'hour'];

export const killingFormationSourceAudit = {
  schoolAgreement: 'not-audited',
  claims: [
    {id: 'killing-food-control', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Killing controlled by food is the highest arrangement, especially with vigorous killing, strong food and a healthy day.', sources},
    {id: 'killing-food-exposed-wealth-resource', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'When food controls killing, exposed wealth may turn food into support for killing and exposed resource may remove food and protect killing.', sources,
      readings: [
        {source: firstPage, text: '不宜露財透印'},
        {source: commentary, text: '不要露財透印'},
      ]},
    {id: 'killing-food-wealth-before-food', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Wealth placed before food, generating killing that food then controls, can complete the formation.', sources,
      readings: [
        {source: firstPage, text: '財先食後，財生用而食以制之'},
        {source: fullerFacsimile, text: '財先食後，財生煞而食以制之'},
        {source: commentary, text: '財先食後，財生煞而食以制之'},
      ]},
    {id: 'killing-food-resource-before-food', evidenceGrade: 'B', editionStatus: 'variant-unresolved',
      claim: 'Only the commentary edition adds resource placed before food restraining excessive food. Both facsimiles go directly to the example.', sources,
      readings: [
        {source: firstPage, text: '財生用而食以制之，格成大貴。如脫脫丞相命'},
        {source: fullerFacsimile, text: '財生煞而食以制之，格成大貴。如脫丞相命'},
        {source: commentary, text: '或印先食後，食太旺而印製，則格成大貴'},
      ]},
    {id: 'killing-food-exposed-resource-break', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Strong killing with shallow food and exposed resource breaks the formation.', sources,
      readings: [
        {source: firstPage, text: '若煞強食淺而露印'},
        {source: fullerFacsimile, text: '若煞強食淺而印露'},
        {source: commentary, text: '若煞強食洩而印露'},
      ]},
    {id: 'killing-resource-sentiment', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Resource protecting killing is not ordinarily desired, but sympathetic killing and resource, illustrated by stems sharing the month root, can form a noble chart.', sources},
    {id: 'killing-heavy-day-light-resource', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'With heavy killing and a light day that cannot bear food, the chart may turn to resource even without a month root, with lesser nobility.', sources},
    {id: 'killing-wealth-party', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Wealth siding with killing is ordinarily undesired.', sources: [firstPage, secondPage, fullerFacsimile, commentary]},
    {id: 'killing-wealth-removes-resource', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'When resource restrains food so that it cannot subdue killing, wealth removing resource and preserving food can form a noble chart.', sources: [secondPage, fullerFacsimile, commentary],
      readings: [
        {source: secondPage, text: '而或食被印制，不能伏煞'},
        {source: fullerFacsimile, text: '而或食被印制，不能服煞'},
        {source: commentary, text: '而或食被制，不能伏煞'},
      ]},
    {id: 'killing-wealth-clears-light-killing', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'With a heavy day, light killing and killing transformed into resource, wealth may clear the formation.', sources: [secondPage, fullerFacsimile, commentary]},
    {id: 'killing-officer-mix-clearing', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Killing mixed with officer is noble when either officer or killing is removed and the chart becomes clear.', sources: [secondPage, fullerFacsimile, commentary]},
    ...killingTransitClaims,
  ],
};

// Natal contexts must persist from the scenario without active transit layers.
function reviewTransitClauses(candidate, strategyPaths, visible, byId, anchorIds, natalRouteIds) {
  const arrivals = groupKillingTransitActors(visible);
  if (!arrivals.length) return [];
  const natalRoutes = candidate.routes.filter(r => natalRouteIds.has(r.id));
  const natalPaths = strategyPaths.filter(p => !p.requiredTransitLayers.length);
  const natalVisible = tenGod => visible.filter(a => a.scope === 'natal' && a.tenGod === tenGod).map(a => a.id);
  const officers = natalVisible('정관'), killings = natalVisible('편관');
  return anchorIds.filter(id => byId.has(id)).flatMap(killingActorId => {
    const routeIds = ruleId => natalRoutes.filter(r => r.ruleId === ruleId && r.roles.target === killingActorId).map(r => r.id);
    const removalIds = new Set(natalRoutes.filter(r => r.ruleId === 'killing-wealth-removes-resource').flatMap(r => r.threatRouteIds ?? []));
    const evidence = (context, {routes = [], paths = [], actors = []} = {}) => ({context, routeIds: routes, pathIds: paths, actorIds: actors});
    return reviewKillingTransitClauses(killingActorId, {
      foodControl: evidence('foodControl', {routes: routeIds('killing-food')}),
      resourceUse: evidence('resourceUse', {paths: natalPaths.filter(p => p.ruleId === 'killing-resource-transmission-review' && p.roles.killing === killingActorId).map(p => p.id)}),
      wealthRemoval: evidence('wealthRemoval', {routes: routeIds('killing-resource-blocks-food').filter(id => removalIds.has(id))}),
      wealthFeeding: evidence('wealthFeeding', {routes: routeIds('killing-wealth')}),
      officerMix: evidence('officerMix', {actors: officers.length && killings.length ? [...officers, ...killings] : []}),
    }, arrivals);
  });
}

export function reviewKillingFormation(candidate, strategyPaths, actors, profiles, read, anchorIds = [], natalRouteIds = new Set()) {
  const byId = new Map(actors.map(actor => [actor.id, actor]));
  const routes = new Map(candidate.routes.map(route => [route.id, route]));
  const visible = actors.filter(actor => actor.layer === 'visible' && profiles.has(actor.id));
  const natalBefore = (firstId, laterId) => {
    const [a, b] = [byId.get(firstId), byId.get(laterId)];
    if (a?.scope !== 'natal' || b?.scope !== 'natal' || a.layer !== 'visible' || b.layer !== 'visible') return null;
    return natalPositionOrder.indexOf(a.position) < natalPositionOrder.indexOf(b.position);
  };
  const unresolved = ids => ids.map(id => ({id, state: 'unresolved'}));
  const foodControl = candidate.routes.filter(r => r.ruleId === 'killing-food').map(r => {
    const foodId = r.roles.helper;
    return {
      routeId: r.id, groundingBasis: r.groundingBasis, food: read(foodId), killing: read(r.roles.target),
      claimIds: ['killing-food-control'], conditions: unresolved(['killing-vigorous', 'food-strong', 'day-healthy']),
      exposedWealth: visible.filter(a => ['정재', '편재'].includes(a.tenGod)).map(a => ({
        claimIds: ['killing-food-exposed-wealth-resource', 'killing-food-wealth-before-food'],
        wealth: read(a.id), wealthBeforeFood: natalBefore(a.id, foodId), actualInterference: null,
      })),
      exposedResource: visible.filter(a => ['정인', '편인'].includes(a.tenGod)).map(a => ({
        claimIds: ['killing-food-exposed-wealth-resource', 'killing-food-exposed-resource-break', 'killing-food-resource-before-food'],
        resource: read(a.id), resourceBeforeFood: natalBefore(a.id, foodId), actualInterference: null,
      })),
      actualEffect: null,
    };
  });
  const resourceUse = strategyPaths.filter(p => p.ruleId === 'killing-resource-transmission-review').map(p => ({
    pathId: p.id, claimIds: ['killing-resource-sentiment', 'killing-heavy-day-light-resource'],
    sharedMonthRootObserved: p.sameMonthRoot ? p.sameMonthRoot.killingHiddenIds.length > 0 && p.sameMonthRoot.resourceHiddenIds.length > 0 : null,
    actualSentiment: null,
  }));
  const wealthFeeding = candidate.routes.filter(r => r.ruleId === 'killing-wealth').map(r => ({
    routeId: r.id, groundingBasis: r.groundingBasis, wealth: read(r.roles.obstacle), killing: read(r.roles.target),
    readings: [
      {claimId: 'killing-wealth-party', reading: 'caution', conditions: unresolved(['killing-uncontrolled'])},
      {claimId: 'killing-wealth-clears-light-killing', reading: 'support', conditions: unresolved(['day-heavy', 'killing-light', 'killing-transformed-to-resource'])},
    ],
    actualEffect: null,
  }));
  const resourceBlocksFood = candidate.threats.filter(t => routes.get(t.threatRouteId)?.ruleId === 'killing-resource-blocks-food').map(t => {
    const route = routes.get(t.threatRouteId);
    return {
      claimId: 'killing-wealth-removes-resource', routeId: route.id, groundingBasis: route.groundingBasis,
      resource: read(route.roles.obstacle), food: read(route.roles.food),
      wealthRemovals: t.rescueRouteIds.map(id => routes.get(id)).filter(r => r?.ruleId === 'killing-wealth-removes-resource').map(r => ({
        routeId: r.id, groundingBasis: r.groundingBasis, wealth: read(r.roles.helper), actualRescue: null,
      })),
      actualDamage: null,
    };
  });
  const visibleOfficer = visible.filter(a => a.tenGod === '정관');
  const visibleKilling = visible.filter(a => a.tenGod === '편관');
  const officerMix = visibleOfficer.length && visibleKilling.length ? {
    claimId: 'killing-officer-mix-clearing',
    officerActorIds: visibleOfficer.map(a => a.id), killingActorIds: visibleKilling.map(a => a.id), actualClearing: null,
  } : null;
  const transitClauseReviews = reviewTransitClauses(candidate, strategyPaths, visible, byId, anchorIds, natalRouteIds);
  return {foodControl, resourceUse, wealthFeeding, resourceBlocksFood, officerMix, transitClauseReviews, actualFormation: null};
}
