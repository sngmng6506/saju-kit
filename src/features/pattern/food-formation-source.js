import {foodTransitClaims, groupFoodTransitActors, reviewFoodTransitClauses} from './food-transit-clauses.js';

const facsimile = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf';
const commentaryText = 'https://www.kaucim.ai/bazi/ziping-zhenquan/lun-shi-shen';
const collatedText = 'https://www.donglishuzhai.net/chapter/3750.html';
const formationText = 'https://www.kaucim.ai/bazi/ziping-zhenquan/lun-yong-shen-cheng-bai-jiu-ying';
const xuCommentary = 'https://dao.time.actor/ziping-zhenquan-pingzhu/juan-5';
const natalPositionOrder = ['year', 'month', 'day', 'hour'];
const wealthSources = [facsimile + '#page=76', commentaryText, collatedText];

export const foodFormationSourceAudit = {
  schoolAgreement: 'not-audited',
  claims: [
    {id: 'food-generates-rooted-wealth', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Food generates wealth. The chapter separately describes wealth with roots, strong day and vigorous food with wealth exposed.', sources: wealthSources},
    {id: 'food-wealth-role-wording', evidenceGrade: 'B', editionStatus: 'variant-unresolved',
      claim: 'The introductory readings differ in naming wealth or proper wealth. The passage also discusses both wealth roles.', sources: wealthSources,
      readings: [
        {source: facsimile + '#page=76', text: '生財'},
        {source: commentaryText, text: '生正財'},
      ]},
    {id: 'food-owl-threat', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The formation chapter lists food meeting owl as damage. The food chapter describes resource controlling food.',
      sources: [facsimile + '#page=29', facsimile + '#page=77', commentaryText, formationText]},
    {id: 'food-exposed-wealth-rescue', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Exposed wealth may rescue food from resource. The result depends on the full configuration.',
      sources: [facsimile + '#page=30', facsimile + '#page=77', commentaryText, formationText]},
    {id: 'food-wealth-feeding-exposed-killing', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Wealth with exposed killing is a damage context. The food chapter also discusses how ordering may interrupt their interaction.',
      sources: [facsimile + '#page=29', facsimile + '#page=77', commentaryText, formationText]},
    {id: 'food-wealth-killing-interposition', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original discusses earlier wealth, later killing and food positioned between them.',
      sources: [facsimile + '#page=77', commentaryText, collatedText]},
    {id: 'food-killing-combination-original', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The witnesses name food combining with killing to preserve wealth.',
      sources: [facsimile + '#page=77', commentaryText, collatedText]},
    {id: 'food-killing-combination-hurting-commentary', evidenceGrade: 'C', editionStatus: 'not-applicable',
      claim: 'Xu Lewu reads the reported food stem as hurting officer and describes a hurting-officer and killing combination.',
      sources: [xuCommentary]},
    {id: 'food-summer-wood-resource-exception', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original allows exposed resource to be compatible when summer fire scorches wood.',
      sources: [facsimile + '#page=77', commentaryText, collatedText]},
    {id: 'food-summer-wood-climate-commentary', evidenceGrade: 'C', editionStatus: 'not-applicable',
      claim: 'Xu Lewu reads summer wood with resource as an adjustment for climate.', sources: [xuCommentary]},
    {id: 'food-killing-without-wealth-alternative', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'When food meets killing, the sources distinguish using killing with exposed resource and a separate example with exposed killing and no wealth.',
      sources: [facsimile + '#page=28', facsimile + '#page=76', commentaryText, formationText]},
    ...foodTransitClaims,
  ],
};

// Natal contexts must persist from the scenario without active transit layers.
function reviewTransitClauses(candidate, strategyPaths, visible, byId, anchorIds, natalRouteIds) {
  const arrivals = groupFoodTransitActors(visible);
  if (!arrivals.length) return [];
  const natalRoutes = candidate.routes.filter(r => natalRouteIds.has(r.id));
  const natalPaths = strategyPaths.filter(p => !p.requiredTransitLayers.length);
  const natalOwlIds = new Set(natalRoutes.filter(r => r.ruleId === 'food-owl').map(r => r.id));
  const rescuedOwlIds = new Set(candidate.threats.filter(t => natalOwlIds.has(t.threatRouteId) &&
    t.rescueRouteIds.some(id => natalRoutes.some(r => r.id === id && r.ruleId === 'food-wealth-rescue'))).map(t => t.threatRouteId));
  return anchorIds.filter(id => byId.has(id)).flatMap(foodActorId => {
    const routeIds = (ruleId, keep = () => true) => natalRoutes.filter(r => r.ruleId === ruleId && r.roles.target === foodActorId && keep(r)).map(r => r.id);
    const pathIds = ruleId => natalPaths.filter(p => p.ruleId === ruleId && p.roles.food === foodActorId).map(p => p.id);
    const evidence = (context, routes, paths) => ({context, routeIds: routes, pathIds: paths});
    return reviewFoodTransitClauses(foodActorId, {
      generation: evidence('generation', routeIds('food-wealth'), []),
      killingResource: evidence('killingResource', [], pathIds('food-killing-resource-alternative-review')),
      killingControl: evidence('killingControl', [], pathIds('food-killing-control-review')),
      owl: evidence('owl', routeIds('food-owl'), []),
      owlRescue: evidence('owlRescue', routeIds('food-owl', r => rescuedOwlIds.has(r.id)), []),
      seasonal: evidence('seasonal', [], pathIds('food-seasonal-resource-review')),
    }, arrivals);
  });
}

export function reviewFoodFormation(candidate, strategyPaths, actors, profiles, read, completeScope, anchorIds = [], natalRouteIds = new Set()) {
  const routes = new Map(candidate.routes.map(route => [route.id, route]));
  const visible = actors.filter(actor => actor.layer === 'visible' && profiles.has(actor.id));
  const visibleKilling = visible.filter(actor => actor.tenGod === '편관');
  const visibleHurting = visible.filter(actor => actor.tenGod === '상관');
  const byId = new Map(actors.map(actor => [actor.id, actor]));
  const natalInterposition = (food, wealthId, killing) => {
    const wealth = byId.get(wealthId);
    if (wealth.scope !== 'natal' || wealth.layer !== 'visible' || killing.scope !== 'natal') return null;
    const wealthPosition = natalPositionOrder.indexOf(wealth.position);
    const killingPosition = natalPositionOrder.indexOf(killing.position);
    const foodActorIds = food.layer === 'visible' ? [food.actorId] : food.exactProjectionActorIds;
    const betweenFoodActorIds = foodActorIds.filter(id => {
      const actor = byId.get(id);
      if (actor?.scope !== 'natal' || actor.layer !== 'visible' || actor.tenGod !== '식신' || actor.stem !== food.stem) return false;
      const position = natalPositionOrder.indexOf(actor.position);
      return Math.min(wealthPosition, killingPosition) < position && position < Math.max(wealthPosition, killingPosition);
    });
    return {claimId: 'food-wealth-killing-interposition', wealthBeforeKilling: wealthPosition < killingPosition, betweenFoodActorIds};
  };
  const visibleWealth = visible.filter(actor => ['정재', '편재'].includes(actor.tenGod));
  const wealthObservation = id => {
    const participant = read(id);
    return {participant, exposed: participant.layer === 'visible',
      unclashedSubstantialRootObserved: profiles.get(id)?.axes.anySubstantial ?? null};
  };
  const wealthSupport = candidate.routes.filter(r => r.ruleId === 'food-wealth').map(r => {
    const food = read(r.roles.target);
    return {
      routeId: r.id, groundingBasis: r.groundingBasis, food, wealth: wealthObservation(r.roles.helper),
      claimIds: ['food-generates-rooted-wealth', 'food-wealth-role-wording'],
      conditions: ['day-strong', 'food-vigorous', 'wealth-root-effective'].map(id => ({id, state: 'unresolved'})),
      exposedKilling: visibleKilling.map(killing => ({
        claimId: 'food-wealth-feeding-exposed-killing', killing: read(killing.id),
        wealthToKilling: {fromActorId: r.roles.helper, toActorId: killing.id, kind: 'generate', actualEffect: null},
        natalInterposition: natalInterposition(food, r.roles.helper, killing),
        hurtingCombinations: visibleHurting.flatMap(hurting => {
          const contacts = profiles.get(killing.id).combinationContactIds;
          const contactIds = profiles.get(hurting.id).combinationContactIds.filter(id => contacts.includes(id));
          return contactIds.length ? [{
            claimId: 'food-killing-combination-hurting-commentary', hurting: read(hurting.id), contactIds,
            actualKillingRestriction: null, actualWealthPreserved: null,
          }] : [];
        }),
        orderingEffect: null, actualDamage: null,
      })),
      actualEffect: null,
    };
  });
  const owlThreats = candidate.threats.filter(t => routes.get(t.threatRouteId)?.ruleId === 'food-owl').map(t => {
    const route = routes.get(t.threatRouteId);
    return {
      claimId: 'food-owl-threat', routeId: route.id, groundingBasis: route.groundingBasis,
      owl: read(route.roles.obstacle), food: read(route.roles.target),
      wealthRescues: t.rescueRouteIds.map(id => routes.get(id)).filter(r => r.ruleId === 'food-wealth-rescue').map(r => ({
        claimId: 'food-exposed-wealth-rescue', routeId: r.id, groundingBasis: r.groundingBasis,
        wealth: wealthObservation(r.roles.helper), actualRescue: null,
      })),
      actualDamage: null,
    };
  });
  const killingAlternatives = strategyPaths.filter(p => ['food-killing-resource-alternative-review', 'food-killing-control-review'].includes(p.ruleId)).map(p => ({
    pathId: p.id, claimId: 'food-killing-without-wealth-alternative',
    visibleWealthActorIds: visibleWealth.map(w => w.id),
    visibleWealthObserved: visibleWealth.length > 0 ? true : completeScope ? false : null,
    wealthAbsenceConfirmed: null, actualStrategy: null,
  }));
  const seasonalResource = strategyPaths.filter(p => p.ruleId === 'food-seasonal-resource-review').map(p => ({
    pathId: p.id, claimIds: ['food-summer-wood-resource-exception', 'food-summer-wood-climate-commentary'],
    owlThreatRouteIds: owlThreats.filter(row => row.food.actorId === p.roles.food && row.owl.actorId === p.roles.helper).map(row => row.routeId),
    climateNeed: null, actualException: null,
  }));
  const transitClauseReviews = reviewTransitClauses(candidate, strategyPaths, visible, byId, anchorIds, natalRouteIds);
  return {wealthSupport, owlThreats, killingAlternatives, seasonalResource, transitClauseReviews, actualFormation: null};
};
