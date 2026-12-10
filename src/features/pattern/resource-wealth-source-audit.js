const facsimile = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf';
const secondFacsimile = 'https://upload.wikimedia.org/wikipedia/commons/d/d5/NLC416-13jh002326-46443_%E6%B7%B5%E6%B5%B7%E5%AD%90%E5%B9%B3_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE_%E7%AC%AC2%E5%8D%B7.pdf';
const printedCommentary = 'https://www.kaucim.ai/bazi/ziping-zhenquan/lun-yin-shou';
const collatedText = 'https://www.donglishuzhai.net/chapter/3748.html';
const xuCommentary = 'https://nangwol.com/post/2673';
const xuPrintedCommentary = 'https://dao.time.actor/ziping-zhenquan-pingzhu/juan-4';
const resourceTransitText = 'https://www.donglishuzhai.net/chapter/3749.html';
const outputSources = [facsimile + '#page=73', printedCommentary];

export const resourceOutputSourceAudit = {
  schoolAgreement: 'not-audited',
  claims: [
    {id: 'R01-strong-day-vigorous-resource-output-release', evidenceGrade: 'A', editionStatus: 'concordant',
      objectiveId: 'drain-resource-supported-strong-day',
      claim: 'The text describes using output to release excess when the day master is strong and resource is vigorous.',
      sources: outputSources},
    {id: 'R01-weak-day-light-resource-repeated-output', evidenceGrade: 'A', editionStatus: 'concordant',
      objectiveId: 'drain-burdens-weak-day',
      claim: 'The text describes a burdensome situation with light resource, a weak day master and repeated output in use.',
      sources: outputSources},
  ],
};

export const resourceOfficerSourceAudit = {
  schoolAgreement: 'not-audited',
  claims: [
    {id: 'R03-officer-independent-use', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original gives exposed proper officer a use beyond generating resource.',
      sources: [facsimile + '#page=72', facsimile + '#page=73', secondFacsimile + '#page=53', printedCommentary]},
    {id: 'R03-officer-purity', evidenceGrade: 'B', editionStatus: 'variant-unresolved',
      claim: 'The editions differ in the wording of the proper-officer purity condition.',
      sources: [facsimile + '#page=73', secondFacsimile + '#page=53', printedCommentary, collatedText],
      readings: [
        {source: facsimile + '#page=73', text: '官星清雜'},
        {source: secondFacsimile + '#page=53', text: '官星清純'},
      ]},
    {id: 'R03-officer-protection-from-output', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original describes examples in which a constrained output stem does not harm proper officer.',
      sources: [secondFacsimile + '#page=53', secondFacsimile + '#page=54', printedCommentary]},
    {id: 'R03-officer-killing-combination', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original describes combining exposed killing while retaining the exposed proper officer in a resource pattern.',
      sources: [facsimile + '#page=74', secondFacsimile + '#page=54', printedCommentary]},
    {id: 'R03-officer-killing-control', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original separately describes exposed officer and killing with control.',
      sources: [facsimile + '#page=74', facsimile + '#page=75', secondFacsimile + '#page=55', printedCommentary]},
    {id: 'R03-officer-killing-commentary', evidenceGrade: 'C', editionStatus: 'not-applicable',
      claim: 'Xu Lewu questions the favorable reading of the examples and considers the control and supply conditions.',
      sources: [xuPrintedCommentary]},
    {id: 'resource-transit-output-exposed-officer', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original describes favorable output transit when proper officer is used, officer is exposed, and resource is heavy.',
      sources: [facsimile + '#page=75', secondFacsimile + '#page=55', resourceTransitText]},
    {id: 'resource-transit-output-officer-with-natal-output', evidenceGrade: 'B', editionStatus: 'variant-unresolved',
      claim: 'A lacuna obscures the attribution of the following output phrase in one witness. The fuller witness cautions against output transit when proper officer is used alongside natal output.',
      sources: [facsimile + '#page=75', secondFacsimile + '#page=55', resourceTransitText],
      readings: [
        {source: facsimile + '#page=75', text: '傷食亦美', contextStatus: 'passage-gap'},
        {source: secondFacsimile + '#page=55', text: '傷食為害', contextStatus: 'context-attested'},
      ]},
    {id: 'resource-transit-output-officer-protection-commentary', evidenceGrade: 'C', editionStatus: 'not-applicable',
      claim: 'Xu Lewu compares how effectively resource protects officer from natal and arriving output in different charts.',
      sources: [xuPrintedCommentary]},
    {id: 'R03-officer-use-commentary', evidenceGrade: 'C', editionStatus: 'not-applicable',
      claim: 'Xu Lewu questions the officer-use reading of the cited example and emphasizes the role of output.',
      sources: [xuPrintedCommentary]},
  ],
};

export const resourceKillingSourceAudit = {
  schoolAgreement: 'not-audited',
  claims: [
    {id: 'R03-strong-day-light-resource', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original describes using killing to generate resource when day is heavy and resource light.',
      sources: [...outputSources, facsimile + '#page=28']},
    {id: 'R03-weak-day-heavy-resource', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original also names the light-day and heavy-resource context.', sources: outputSources},
    {id: 'R03-weak-day-scope-commentary', evidenceGrade: 'C', editionStatus: 'not-applicable',
      claim: 'Xu Lewu reads the cited light-day and heavy-resource example as following overwhelming resource.',
      sources: [xuPrintedCommentary]},
    {id: 'R03-both-heavy-killing-caution', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original cautions against using killing when day and resource are both heavy.',
      sources: [...outputSources, facsimile + '#page=29']},
    {id: 'R03-killing-with-regulated-output', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original separately describes regulated killing with resource support and output release.',
      sources: [facsimile + '#page=74', printedCommentary]},
    {id: 'R03-killing-resource-preserved-by-peer', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original describes exposed killing in a resource pattern and using rob wealth to preserve killing and resource.',
      sources: [facsimile + '#page=75', secondFacsimile + '#page=55', printedCommentary]},
    {id: 'R03-peer-controls-damaging-wealth-commentary', evidenceGrade: 'C', editionStatus: 'not-applicable',
      claim: 'Xu Lewu reads preservation through the peer controlling the wealth stem that threatens resource.',
      sources: [xuPrintedCommentary]},
    {id: 'R03-wealth-feeds-killing-and-damages-resource-commentary', evidenceGrade: 'C', editionStatus: 'not-applicable',
      claim: 'In the transit commentary, wealth can generate killing while damaging resource and interrupting mediation.',
      sources: [xuPrintedCommentary]},
    {id: 'R03-output-role-commentary', evidenceGrade: 'C', editionStatus: 'not-applicable',
      claim: 'Xu Lewu distinguishes using output for release from assigning it to control killing.',
      sources: [xuPrintedCommentary]},
  ],
};

export const resourceKillingContexts = [
  {id: 'killing-supplies-light-resource', assumedDirection: 'strong',
    claimIds: ['R03-strong-day-light-resource'], conditions: ['resource-light', 'killing-supply-effective', 'resource-preserved']},
  {id: 'weak-day-heavy-resource-original-reading', assumedDirection: 'weak',
    claimIds: ['R03-weak-day-heavy-resource', 'R03-weak-day-scope-commentary'],
    conditions: ['resource-heavy', 'ordinary-scope-established', 'killing-supply-useful']},
  {id: 'both-heavy-killing-caution', assumedDirection: 'strong',
    claimIds: ['R03-both-heavy-killing-caution'], conditions: ['resource-heavy', 'killing-in-use']},
  {id: 'killing-with-regulated-output', assumedDirection: null,
    claimIds: ['R03-killing-with-regulated-output', 'R03-output-role-commentary'],
    conditions: ['killing-regulated', 'resource-delivery-effective', 'output-release-effective', 'output-role-resolved']},
];

export const resourceWealthSourceAudit = {
  schoolAgreement: 'not-audited',
  claims: [
    {id: 'resource-transit-wealth-officer', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original favors wealth transit when proper officer is used, officer is exposed and resource is heavy.',
      sources: [facsimile + '#page=75', secondFacsimile + '#page=55', resourceTransitText]},
    {id: 'resource-transit-wealth-killing', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original warns against wealth transit when the resource pattern uses seven killing.',
      sources: [secondFacsimile + '#page=55', resourceTransitText]},
    {id: 'resource-transit-wealth-use-commentary', evidenceGrade: 'C', editionStatus: 'not-applicable',
      claim: 'Xu Lewu considers actual role use and explains that wealth can feed killing while injuring needed resource.',
      sources: [xuPrintedCommentary]},
    {id: 'R02-output-generates-light-wealth', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original describes exposed output generating wealth in the context of heavy resource and light wealth.',
      sources: [facsimile + '#page=74', secondFacsimile + '#page=54', printedCommentary]},
    {id: 'R02-wealth-combination-preserves-food', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'The original separately describes a wealth combination in a case of preserving food.',
      sources: [facsimile + '#page=74', secondFacsimile + '#page=54', printedCommentary]},
    {id: 'R02-resource-restriction-preserves-food-commentary', evidenceGrade: 'C', editionStatus: 'not-applicable',
      claim: 'Xu Lewu reads the wealth-resource combination in the example as restricting resource to preserve food.',
      sources: [xuPrintedCommentary]},
    {id: 'R02-wealth-exposed', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Wealth is exposed in the resource-excess moderation context.',
      sources: [facsimile + '#page=28', facsimile + '#page=74', printedCommentary]},
    {id: 'R02-weak-resource-heavy-wealth-no-rescue', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Light resource, heavy wealth and no peer rescue describe the resource injury context.',
      sources: [facsimile + '#page=74', printedCommentary]},
    {id: 'R02-wealth-root-depth', evidenceGrade: 'B', editionStatus: 'variant-unresolved',
      claim: 'The moderation readings differ on requiring deep rooting. The quoted phrase leaves the rooted actor implicit.',
      sources: [facsimile + '#page=28', facsimile + '#page=74', printedCommentary, collatedText],
      readings: [
        {source: facsimile + '#page=74', text: '不要根深', subject: 'implicit', interpretation: 'deep-root-not-required'},
        {source: printedCommentary, text: '只要根深', subject: 'implicit', interpretation: 'deep-root-condition-stated'},
        {source: facsimile + '#page=28', text: '財透根輕', subject: 'wealth', interpretation: 'light-wealth-root-in-formation-context'},
      ]},
    {id: 'R02-deep-resource-root-commentary', evidenceGrade: 'C', editionStatus: 'not-applicable',
      claim: 'Xu Lewu reads the deep root in the moderation passage as the root of resource.',
      sources: [xuPrintedCommentary]},
    {id: 'R02-weak-day-premise', evidenceGrade: 'D', editionStatus: 'not-applicable',
      claim: 'The engine uses weak day strength as a conditional context for resource injury.',
      sources: [facsimile + '#page=74', printedCommentary]},
  ],
};

export const resourceOutputCombinationSourceAudit = {
  id: 'C04-resource-output-combination-target',
  evidenceGrade: 'B',
  editionStatus: 'variant-unresolved',
  schoolAgreement: 'not-audited',
  claim: 'The witnesses name different targets for the reported loss of generation after the combination in the 牛監簿 chart.',
  sources: [facsimile + '#page=74', printedCommentary, collatedText, xuCommentary],
  readings: [
    {source: facsimile + '#page=74', text: '乙合庚而不生丙', targetStem: '병', targetRole: 'wealth'},
    {source: printedCommentary, text: '乙合庚而不生癸', targetStem: '계', targetRole: 'day'},
  ],
};
