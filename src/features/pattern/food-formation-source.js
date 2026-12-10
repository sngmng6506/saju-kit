const facsimile = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf';
const commentaryText = 'https://www.kaucim.ai/bazi/ziping-zhenquan/lun-shi-shen';
const collatedText = 'https://www.donglishuzhai.net/chapter/3750.html';
const formationText = 'https://www.kaucim.ai/bazi/ziping-zhenquan/lun-yong-shen-cheng-bai-jiu-ying';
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
    {id: 'food-killing-without-wealth-alternative', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'When food meets killing, the sources distinguish using killing with exposed resource and a separate example with exposed killing and no wealth.',
      sources: [facsimile + '#page=28', facsimile + '#page=76', commentaryText, formationText]},
  ],
};

export function reviewFoodFormation(candidate, strategyPaths, actors, profiles, read, completeScope) {
  const routes = new Map(candidate.routes.map(route => [route.id, route]));
  const visible = actors.filter(actor => actor.layer === 'visible' && profiles.has(actor.id));
  const visibleKilling = visible.filter(actor => actor.tenGod === '편관');
  const visibleWealth = visible.filter(actor => ['정재', '편재'].includes(actor.tenGod));
  const wealthObservation = id => {
    const participant = read(id);
    return {participant, exposed: participant.layer === 'visible',
      unclashedSubstantialRootObserved: profiles.get(id)?.axes.anySubstantial ?? null};
  };
  const wealthSupport = candidate.routes.filter(r => r.ruleId === 'food-wealth').map(r => ({
    routeId: r.id, groundingBasis: r.groundingBasis, food: read(r.roles.target), wealth: wealthObservation(r.roles.helper),
    claimIds: ['food-generates-rooted-wealth', 'food-wealth-role-wording'],
    conditions: ['day-strong', 'food-vigorous', 'wealth-root-effective'].map(id => ({id, state: 'unresolved'})),
    exposedKilling: visibleKilling.map(killing => ({
      claimId: 'food-wealth-feeding-exposed-killing', killing: read(killing.id),
      wealthToKilling: {fromActorId: r.roles.helper, toActorId: killing.id, kind: 'generate', actualEffect: null},
      orderingEffect: null, actualDamage: null,
    })),
    actualEffect: null,
  }));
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
  return {wealthSupport, owlThreats, killingAlternatives, actualFormation: null};
};
