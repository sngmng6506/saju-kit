const facsimile = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf';
const printedCommentary = 'https://www.kaucim.ai/bazi/ziping-zhenquan/lun-yin-shou';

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
      sources: [facsimile + '#page=28', facsimile + '#page=74', printedCommentary]},
    {id: 'R02-weak-day-premise', evidenceGrade: 'D', editionStatus: 'not-applicable',
      claim: 'The engine uses weak day strength as a conditional context for resource injury.',
      sources: [facsimile + '#page=74', printedCommentary]},
  ],
};
