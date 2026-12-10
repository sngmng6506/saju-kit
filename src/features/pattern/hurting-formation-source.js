import {elementRelation} from '../../core/elements.js';
import {groupHurtingTransitActors, hurtingTransitClaims, reviewHurtingTransitClauses} from './hurting-transit-clauses.js';

const facsimile = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf';
const fullerFacsimile = 'https://upload.wikimedia.org/wikipedia/commons/d/d5/NLC416-13jh002326-46443_%E6%B7%B5%E6%B5%B7%E5%AD%90%E5%B9%B3_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE_%E7%AC%AC2%E5%8D%B7.pdf';
const commentary = 'https://dao.time.actor/ziping-zhenquan-pingzhu/juan-5';
const [p74, p75, p76] = [83, 84, 85].map(page => facsimile + '#page=' + page);
const [b47, b48] = [60, 61].map(page => fullerFacsimile + '#page=' + page);
const natalPositionOrder = ['year', 'month', 'day', 'hour'];
const winterBranches = ['해', '자', '축'];

export const hurtingFormationSourceAudit = {
  schoolAgreement: 'not-audited',
  claims: [
    {id: 'hurting-wealth-strong-rooted', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Hurting officer generating wealth is most favorable when the day is strong and wealth is rooted.', sources: [p74, b47, commentary]},
    {id: 'hurting-wealth-shared-month-root', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Wealth and hurting officer are sympathetic when both stems share the month root.', sources: [p74, b47, commentary]},
    {id: 'hurting-resource-vigorous-hurting', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Resource controlling hurting officer is noble when hurting is vigorous and the day slightly weak. Light hurting with a heavy day and many resources is poor.', sources: [p74, b47, commentary]},
    {id: 'hurting-resource-root-wording', evidenceGrade: 'B', editionStatus: 'variant-unresolved',
      claim: 'The witnesses differ on whether resource must have a deep root or is already vigorous and deeply rooted.', sources: [p74, b47, commentary],
      readings: [
        {source: p74, text: '然印要根深，不必多見'},
        {source: b47, text: '然印旺根深，不必多見'},
        {source: commentary, text: '然印旺極深，不必多見'},
      ]},
    {id: 'hurting-resource-both-roles-exposed', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Direct and indirect resource exposed together make the chart less refined.', sources: [p74, b47, commentary]},
    {id: 'hurting-wealth-resource-separated', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Wealth and resource used together must both be clear among the stems and not obstruct each other, as when they are separated by other stems.', sources: [p74, p75, b47, b48, commentary]},
    {id: 'hurting-wealth-resource-generation-wording', evidenceGrade: 'B', editionStatus: 'variant-unresolved',
      claim: 'The witnesses differ on whether the wealth side must generate wealth or is simply the wealth-generating case.', sources: [p74, b47, commentary],
      readings: [
        {source: p74, text: '又是生財者'},
        {source: b47, text: '又必生財者'},
        {source: commentary, text: '又必生財者'},
      ]},
    {id: 'hurting-killing-resource-without-wealth', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'With heavy hurting and a weak day, killing may generate resource that supports the day and controls hurting. It is noble only without wealth.', sources: [p75, b48, commentary]},
    {id: 'hurting-officer-metal-water', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Hurting officer using officer suits metal and water. Officer needs wealth and resource as aides and hurting must not be exposed with officer.', sources: [p75, p76, b48, commentary]},
    {id: 'hurting-officer-killing-clearing', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'When officer and killing are both exposed in a hurting officer chart, the stems must be cleared.', sources: [p76, b48, commentary],
      readings: [
        {source: p76, text: '金水得之亦貴'},
        {source: b48, text: '金水得之亦貴'},
        {source: commentary, text: '金水得之亦清'},
      ]},
    ...hurtingTransitClaims,
  ],
};

const generates = (from, to) => {
  const rel = elementRelation(from.element, to.element);
  return rel.type === 'generate' && rel.direction === 'left-to-right';
};

// Natal contexts must persist from the scenario without active transit layers.
function reviewTransitClauses(candidate, visible, anchorIds, natalRouteIds) {
  const arrivals = groupHurtingTransitActors(visible);
  if (!arrivals.length) return [];
  const natal = visible.filter(a => a.scope === 'natal');
  const ids = gods => natal.filter(a => gods.includes(a.tenGod)).map(a => a.id);
  const wealth = ids(['정재', '편재']), resource = ids(['정인', '편인']), killing = ids(['편관']);
  const byId = new Map(natal.map(a => [a.id, a]));
  const killingResource = [...new Set(killing.flatMap(k => resource.filter(i => generates(byId.get(k), byId.get(i))).flatMap(i => [k, i])))];
  return anchorIds.flatMap(hurtingActorId => {
    const routeIds = ruleId => candidate.routes.filter(r => natalRouteIds.has(r.id) && r.ruleId === ruleId && r.roles.target === hurtingActorId).map(r => r.id);
    const evidence = (context, routes, actors = []) => ({context, routeIds: routes, actorIds: actors});
    return reviewHurtingTransitClauses(hurtingActorId, {
      wealthUse: evidence('wealthUse', routeIds('hurting-wealth')),
      resourceUse: evidence('resourceUse', routeIds('hurting-resource')),
      wealthResource: evidence('wealthResource', [], wealth.length && resource.length ? [...wealth, ...resource] : []),
      killingResource: evidence('killingResource', [], killingResource),
      carriedKilling: evidence('carriedKilling', [], killing),
      officerUse: evidence('officerUse', routeIds('hurting-officer-conflict')),
    }, arrivals);
  });
}

export function reviewHurtingFormation(candidate, actors, profiles, read, completeScope, monthBranch, anchorIds = [], natalRouteIds = new Set()) {
  const visible = actors.filter(a => a.layer === 'visible' && profiles.has(a.id));
  const natal = visible.filter(a => a.scope === 'natal');
  const byGod = (pool, gods) => pool.filter(a => gods.includes(a.tenGod));
  const monthHiddenStems = new Set(actors.filter(a => a.scope === 'natal' && a.position === 'month' && a.layer !== 'visible').map(a => a.stem));
  const unresolved = ids => ids.map(id => ({id, state: 'unresolved'}));
  const observed = list => list.length ? true : completeScope ? false : null;
  const day = actors.find(a => a.dayReference) ?? actors.find(a => a.id === 'visible:day');
  const route = ruleId => candidate.routes.filter(r => r.ruleId === ruleId);

  const wealthUse = route('hurting-wealth').map(r => {
    const hurting = read(r.roles.target), wealth = read(r.roles.helper);
    return {
      routeId: r.id, groundingBasis: r.groundingBasis, hurting, wealth,
      claimIds: ['hurting-wealth-strong-rooted'], conditions: unresolved(['day-strong', 'wealth-rooted']),
      sharedMonthRoot: {claimId: 'hurting-wealth-shared-month-root',
        observed: monthHiddenStems.has(hurting.stem) && monthHiddenStems.has(wealth.stem), actualSentiment: null},
      actualEffect: null,
    };
  });
  const directResource = byGod(natal, ['정인']), indirectResource = byGod(natal, ['편인']);
  const resourceUse = route('hurting-resource').map(r => ({
    routeId: r.id, groundingBasis: r.groundingBasis, resource: read(r.roles.helper), hurting: read(r.roles.target),
    claimIds: ['hurting-resource-vigorous-hurting', 'hurting-resource-root-wording'],
    conditions: unresolved(['hurting-vigorous', 'day-slightly-weak', 'resource-root-reading-resolved']),
    bothResourceRolesExposed: {claimId: 'hurting-resource-both-roles-exposed',
      directResourceActorIds: directResource.map(a => a.id), indirectResourceActorIds: indirectResource.map(a => a.id),
      observed: directResource.length && indirectResource.length ? true : completeScope ? false : null},
    actualEffect: null,
  }));
  const index = a => natalPositionOrder.indexOf(a.position);
  const wealthResourcePairs = byGod(natal, ['정재', '편재']).flatMap(w => byGod(natal, ['정인', '편인']).map(i => {
    const [lo, hi] = [Math.min(index(w), index(i)), Math.max(index(w), index(i))];
    return {
      claimIds: ['hurting-wealth-resource-separated', 'hurting-wealth-resource-generation-wording'],
      wealth: read(w.id), resource: read(i.id),
      betweenActorIds: natal.filter(a => index(a) > lo && index(a) < hi).map(a => a.id),
      adjacent: hi - lo === 1, actualNoninterference: null,
    };
  }));
  const visibleWealth = byGod(natal, ['정재', '편재']);
  const killingResource = byGod(visible, ['편관']).flatMap(k => byGod(visible, ['정인', '편인']).filter(i => generates(k, i)).map(i => ({
    claimId: 'hurting-killing-resource-without-wealth', killing: read(k.id), resource: read(i.id),
    visibleWealthActorIds: visibleWealth.map(a => a.id), visibleWealthObserved: observed(visibleWealth),
    conditions: unresolved(['hurting-heavy', 'day-weak', 'wealth-absent']), actualEffect: null,
  })));
  const officerUse = route('hurting-officer-conflict').map(r => ({
    routeId: r.id, groundingBasis: r.groundingBasis, officer: read(r.roles.obstacle), hurting: read(r.roles.target),
    claimId: 'hurting-officer-metal-water',
    metalDayWinterMonth: ['경', '신'].includes(day?.stem) && winterBranches.includes(monthBranch),
    wealthAideActorIds: visibleWealth.map(a => a.id), resourceAideActorIds: byGod(natal, ['정인', '편인']).map(a => a.id),
    exposedHurtingActorIds: byGod(natal, ['상관']).map(a => a.id),
    conditions: unresolved(['metal-water-exception', 'officer-aided', 'hurting-not-coexposed']), actualEffect: null,
  }));
  const officers = byGod(visible, ['정관']), killings = byGod(visible, ['편관']);
  const officerKillingMix = officers.length && killings.length ? {
    claimId: 'hurting-officer-killing-clearing', officerActorIds: officers.map(a => a.id), killingActorIds: killings.map(a => a.id), actualClearing: null,
  } : null;
  const transitClauseReviews = reviewTransitClauses(candidate, visible, anchorIds.filter(id => actors.some(a => a.id === id)), natalRouteIds);
  return {wealthUse, resourceUse, wealthResourcePairs, killingResource, officerUse, officerKillingMix, transitClauseReviews, actualFormation: null};
}
