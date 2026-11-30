import {observeTransformationContext} from './formation-context.mjs';

// Literal month clauses only; neither a complete source rule nor necessary conditions
// across schools. Electronic witnesses inspected 2026-11-30.
const sources=[
 {id:'ditiansui-conghua-zhen-month',url:'https://zh.wikisource.org/zh/滴天髓/07',months:{
  earth:['진','술','축','미'],metal:['신','유','술'],water:['해','자','축'],wood:['인','묘','진'],fire:['사','오','미']
 }},
 {id:'sanming-tonghui-earth-month',url:'https://guoxue3000.com/tw/books/330/chapters/34',months:{earth:['진','술','축','미','오']}}
];
export function reviewTransformationSourceConditions({saju,request}={}){
 const context=observeTransformationContext({saju,request});
 const month=saju.pillars.month.branch;
 return {version:'transformation-source-conditions-v1',context,decisionAuthority:false,
  reviews:context.candidates.flatMap(c=>sources.filter(s=>Object.hasOwn(s.months,c.target)).map(s=>({
   candidateId:c.candidateId,sourceId:s.id,sourceUrl:s.url,scope:'literal-month-clause-only',
   predicates:{monthMatch:s.months[c.target].includes(month),dayParticipation:c.candidateId.split(':').includes('day'),
    visibleCompetition: c.competitionRefs.length>0,completeHour:c.completeness.hour},
   unresolved:['effective-month-command','participant-root-retention','effective-support','effective-control','competition-resolution','source-specific-exceptions'],
   formationStatus:'unresolved',decisionAuthority:false
  })))};
}
