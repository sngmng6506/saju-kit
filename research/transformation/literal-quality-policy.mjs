import {observeCompetition} from './competition.mjs';
import {evaluateTransformationQuality} from './transformation-quality.mjs';

const sourceId='ditiansui-jiyao-zhen-jia-literal-v1';
const sourceUrl='https://dao.time.actor/ditiansui-jiyao';
const slots=['year','month','day','hour'];
// A narrow reading of the original commentary, not Ren's broader exceptions.
// The exclusion clause is read as referring to other visible stems only.
export function reviewLiteralQualityPolicy({saju}={}){
 const stems=slots.map(k=>saju.pillars[k]?.stem??null);
 const competition=observeCompetition(stems);
 const month=saju.pillars.month.branch;
 const reviews=competition.candidates.filter(c=>c.includesDay&&stems[2]==='갑'&&c.target==='earth').map(c=>{
  const partner=c.participants.find(x=>x!=='day');
  const extras=slots.filter(k=>!c.participants.includes(k)).map(k=>saju.pillars[k]?.stem??null);
  const predicates={
   storageMonth:['진','술','축','미'].includes(month),
   monthOrHourPartner:['month','hour'].includes(partner),
   uniqueJi:stems.filter(s=>s==='기').length>1?false:stems.includes(null)?null:true,
   excludedVisibleStemsAbsent:extras.some(s=>['임','계','갑','을','경'].includes(s))?false:extras.includes(null)?null:true
  };
  const values=Object.values(predicates);
  const literalStatus=values.includes(false)?'not-matched':values.includes(null)?'unresolved':'matched';
  const evidence=literalStatus==='matched'?[{id:c.id+'/literal-jia',candidateId:c.id,sourceId,axis:'genuine',sign:'support',clauseRef:sourceUrl+'#jia-literal-reading',observationRef:JSON.stringify([stems,month,c.id])}]:[];
  return {candidateId:c.id,predicates,literalStatus,quality:evaluateTransformationQuality({candidateId:c.id,sourceId,evidence}),formationStatus:'unresolved',decisionAuthority:false};
 });
 return {version:'literal-quality-policy-v1',sourceId,sourceUrl,reviews,limitations:['visible-only-reading','not-universal-necessary-condition','other-source-exceptions-not-resolved'],decisionAuthority:false};
}
