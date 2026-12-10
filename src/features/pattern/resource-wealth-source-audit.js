const facsimile = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf';
const printedCommentary = 'https://www.kaucim.ai/bazi/ziping-zhenquan/lun-yin-shou';
const collatedText = 'https://www.donglishuzhai.net/chapter/3748.html';
const xuCommentary = 'https://nangwol.com/post/2673';

export const resourceWealthSourceAudit = {
  schoolAgreement: 'not-audited',
  claims: [
    {id: 'R02-wealth-exposed', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Wealth is exposed in the resource-excess moderation context.',
      sources: [facsimile + '#page=28', facsimile + '#page=74', printedCommentary]},
    {id: 'R02-weak-resource-heavy-wealth-no-rescue', evidenceGrade: 'A', editionStatus: 'concordant',
      claim: 'Light resource, heavy wealth and no peer rescue describe the resource injury context.',
      sources: [facsimile + '#page=74', printedCommentary]},
    {id: 'R02-wealth-root-depth', evidenceGrade: 'B', editionStatus: 'variant-unresolved',
      claim: 'The witnesses differ on whether a deep root is required in the wealth-moderation context.',
      sources: [facsimile + '#page=28', facsimile + '#page=74', printedCommentary, collatedText],
      readings: [
        {source: facsimile + '#page=74', text: '不要根深', interpretation: 'deep-root-not-required'},
        {source: printedCommentary, text: '只要根深', interpretation: 'deep-root-condition-stated'},
        {source: facsimile + '#page=28', text: '財透根輕', interpretation: 'light-wealth-root-in-formation-context'},
      ]},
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
