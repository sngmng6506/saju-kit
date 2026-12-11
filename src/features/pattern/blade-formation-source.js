import {bladeTransitClaims, groupBladeTransitActors, reviewBladeTransitClauses} from './blade-transit-clauses.js';

const facsimile = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf';
const [a77, a78, a79] = [86, 87, 88].map(page => facsimile + '#page=' + page);
const fuller = 'https://upload.wikimedia.org/wikipedia/commons/d/d5/NLC416-13jh002326-46443_%E6%B7%B5%E6%B5%B7%E5%AD%90%E5%B9%B3_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE_%E7%AC%AC2%E5%8D%B7.pdf';
const [b49, b50] = [62, 63].map(page => fuller + '#page=' + page);
const commentary = 'https://dao.time.actor/ziping-zhenquan-pingzhu/juan-5';

export const bladeFormationSourceAudit = {
  schoolAgreement: 'not-audited',
  claims: [
    {id: 'blade-controller-with-wealth-resource', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The blade should be subdued by officer or killing, and wealth and resource accompanying them are especially noble.', sources: [a77, b49, commentary]},
    {id: 'blade-exposed-combines-killing', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'An exposed blade does not harm officer, but an exposed blade combining exposed killing makes killing forget to control the blade.', sources: [a77, a78, b49, b50, commentary]},
    {id: 'blade-controller-exposed-rooted', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Exposed and deeply rooted officer or killing gives greater nobility than hidden or shallowly rooted officer or killing.', sources: [a78, b50, commentary]},
    {id: 'blade-killing-root-example-wording', evidenceGrade: 'B', editionStatus: 'variant-unresolved',
      claim: 'The witnesses differ on whether the second exposed-killing example has a deep or shallow root.', sources: [a78, b50, commentary],
      readings: [
        {source: a78, text: '透煞根深，財印助之'},
        {source: b50, text: '透煞根深，財印助之'},
        {source: commentary, text: '透煞根淺，財印助之'},
      ]},
    {id: 'blade-controller-output-protection', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'A blade controlled by officer or killing may carry output when resource protects the controller, excessive killing is trimmed or light officer and killing are cleared.', sources: [a78, b50, commentary]},
    {id: 'blade-officer-killing-clearing', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'With officer and killing both exposed, combining away officer leaves pure killing, which suits the blade pattern.', sources: [a78, a79, b50, commentary]},
    {id: 'blade-wu-month-resource', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'A wu day in the wu month with exposed fire turns the blade into resource. Exposed wealth and killing together remove resource and preserve killing.', sources: [a79, b50, commentary]},
    {id: 'blade-wealth-through-output', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The blade pattern dislikes using wealth unless deeply rooted wealth uses output to turn the blade into wealth.', sources: [a79, b50, commentary],
      readings: [
        {source: a79, text: '任專刃生財'},
        {source: b50, text: '以轉刃生財'},
        {source: commentary, text: '以轉刃生財'},
      ]},
    ...bladeTransitClaims,
  ],
};

// Natal contexts must persist from the scenario without active transit layers.
function reviewTransitClauses(candidate, actors, visible, natalRouteIds) {
  const arrivals = groupBladeTransitActors(visible);
  if (!arrivals.length) return [];
  const byId = new Map(actors.map(a => [a.id, a]));
  const natal = visible.filter(a => a.scope === 'natal');
  const ids = gods => natal.filter(a => gods.includes(a.tenGod)).map(a => a.id);
  const controllerRoutes = god => candidate.routes.filter(r => natalRouteIds.has(r.id) && r.ruleId === 'blade-controller' &&
    byId.get(r.roles.controller)?.scope === 'natal' && byId.get(r.roles.controller)?.tenGod === god).map(r => r.id);
  const officers = ids(['정관']), killings = ids(['편관']), wealth = ids(['정재', '편재']), output = ids(['식신', '상관']);
  const evidence = (context, routes, actorIds = []) => ({context, routeIds: routes, actorIds});
  return reviewBladeTransitClauses('visible:day', {
    officerUse: evidence('officerUse', controllerRoutes('정관')),
    killingUse: evidence('killingUse', controllerRoutes('편관')),
    officerKillingMix: evidence('officerKillingMix', [], officers.length && killings.length ? [...officers, ...killings] : []),
    wealthUse: evidence('wealthUse', [], wealth.length && output.length ? [...wealth, ...output] : []),
  }, arrivals);
}

export function reviewBladeFormation(candidate, actors, profiles, read, completeScope, monthBranch, natalRouteIds = new Set()) {
  const routes = new Map(candidate.routes.map(r => [r.id, r]));
  const visible = actors.filter(a => a.layer === 'visible' && profiles.has(a.id));
  const natal = visible.filter(a => a.scope === 'natal');
  const byGod = (pool, gods) => pool.filter(a => gods.includes(a.tenGod));
  const ids = list => list.map(a => a.id);
  const observed = list => list.length ? true : completeScope ? false : null;
  const contacts = (a, b) => profiles.get(a.id).combinationContactIds.filter(id => profiles.get(b.id).combinationContactIds.includes(id));
  const day = actors.find(a => a.id === 'visible:day');
  const wealth = byGod(natal, ['정재', '편재']), resource = byGod(natal, ['정인', '편인']);

  const controllerUse = candidate.routes.filter(r => r.ruleId === 'blade-controller').map(r => {
    const controller = read(r.roles.controller);
    return {
      routeId: r.id, groundingBasis: r.groundingBasis, controller,
      claimIds: ['blade-controller-with-wealth-resource', 'blade-controller-exposed-rooted', 'blade-killing-root-example-wording'],
      controllerExposed: controller.layer === 'visible', controllerRootIds: [...controller.rootIds],
      wealthActorIds: ids(wealth), resourceActorIds: ids(resource),
      conditions: [{id: 'controller-root-depth', state: 'unresolved'}], actualEffect: null,
    };
  });
  const bladeStems = byGod(visible, ['겁재']), killings = byGod(visible, ['편관']), officers = byGod(visible, ['정관']);
  const bladeKillingCombinations = bladeStems.flatMap(b => killings.flatMap(k => {
    const contactIds = contacts(b, k);
    return contactIds.length ? [{claimId: 'blade-exposed-combines-killing', blade: read(b.id), killing: read(k.id), contactIds, actualRestriction: null}] : [];
  }));
  const controllerDamage = candidate.threats.filter(t => routes.get(t.threatRouteId)?.ruleId === 'blade-controller-damage').map(t => {
    const route = routes.get(t.threatRouteId);
    return {
      claimId: 'blade-controller-output-protection', routeId: route.id, groundingBasis: route.groundingBasis,
      output: read(route.roles.obstacle), controller: read(route.roles.controller),
      resourceProtections: t.rescueRouteIds.map(id => routes.get(id)).filter(r => r?.ruleId === 'blade-resource-rescue').map(r => ({
        routeId: r.id, groundingBasis: r.groundingBasis, resource: read(r.roles.helper), actualRescue: null,
      })),
      actualDamage: null,
    };
  });
  const officerKillingMix = officers.length && killings.length ? {
    claimId: 'blade-officer-killing-clearing', officerActorIds: ids(officers), killingActorIds: ids(killings),
    officerCombinations: officers.flatMap(o => visible.filter(a => a.id !== o.id && a.id !== 'visible:day').flatMap(p => {
      const contactIds = contacts(o, p);
      return contactIds.length ? [{officerActorId: o.id, partnerActorId: p.id, contactIds}] : [];
    })),
    actualClearing: null,
  } : null;
  const exposedFire = natal.filter(a => a.id !== 'visible:day' && ['병', '정'].includes(a.stem));
  const wuMonthResource = day?.stem === '무' && monthBranch === '오' ? {
    claimId: 'blade-wu-month-resource', exposedFireActorIds: ids(exposedFire),
    exposedWealthActorIds: ids(wealth), exposedKillingActorIds: ids(byGod(natal, ['편관'])),
    wealthAndKillingExposed: wealth.length && byGod(natal, ['편관']).length ? true : completeScope ? false : null,
    actualTransformation: null,
  } : null;
  const output = byGod(natal, ['식신', '상관']);
  const wealthUse = wealth.length ? {
    claimId: 'blade-wealth-through-output', wealthActorIds: ids(wealth), outputActorIds: ids(output),
    outputObserved: observed(output), conditions: [{id: 'wealth-root-deep', state: 'unresolved'}], actualEffect: null,
  } : null;
  const transitClauseReviews = reviewTransitClauses(candidate, actors, visible, natalRouteIds);
  return {controllerUse, bladeKillingCombinations, controllerDamage, officerKillingMix, wuMonthResource, wealthUse, transitClauseReviews, actualFormation: null};
}
