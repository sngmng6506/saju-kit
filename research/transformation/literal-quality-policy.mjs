import {observeCompetition} from './competition.mjs';
import {evaluateTransformationQuality} from './transformation-quality.mjs';

const sourceId='ditiansui-chanwei-original-note-literal-v2';
const sourceUrl='https://taodial.com/zh-hans/learn/classics/di-tian-sui/read/047/';
const slots=['year','month','day','hour'];
const months={earth:['진','술','축','미'],metal:['신','유','술'],water:['해','자','축'],wood:['인','묘','진'],fire:['사','오','미']};
const exists=(xs,p)=>xs.some(x=>x!==null&&p(x))?true:xs.includes(null)?null:false;
export function reviewLiteralQualityPolicy({saju}={}){
 const stems=slots.map(k=>saju.pillars[k]?.stem??null);
 const branches=slots.map(k=>saju.pillars[k]?.branch??null);
 const competition=observeCompetition(stems);
 const reviews=competition.candidates.filter(c=>c.includesDay&&(c.target!=='earth'||stems[2]==='갑')).map(c=>{
  const partner=c.participants.find(x=>x!=='day');
  const extras=slots.filter(k=>!c.participants.includes(k)).map(k=>saju.pillars[k]?.stem??null);
  const competing=competition.conflicts.some(e=>e.candidateIds.includes(c.id));
  const predicates={seasonMatch:months[c.target].includes(branches[1]),
   solitaryPair:competing?false:stems.includes(null)?null:true,
   chenPresent:exists(branches,b=>b==='진')};
  if(c.target==='earth')Object.assign(predicates,{
   monthOrHourPartner:['month','hour'].includes(partner),
   uniqueJi:stems.filter(s=>s==='기').length>1?false:stems.includes(null)?null:true,
   excludedVisibleStemsAbsent:extras.some(s=>['임','계','갑','을','무'].includes(s))?false:extras.includes(null)?null:true
  });
  const values=Object.values(predicates);
  const literalStatus=values.includes(false)?'not-matched':values.includes(null)?'unresolved':'matched';
  const evidence=literalStatus==='matched'?[{id:c.id+'/literal',candidateId:c.id,sourceId,axis:'genuine',sign:'support',clauseRef:sourceUrl+'#original-note',observationRef:JSON.stringify([stems,branches,c.id])}]:[];
  return {candidateId:c.id,target:c.target,predicates,literalStatus,quality:evaluateTransformationQuality({candidateId:c.id,sourceId,evidence}),formationStatus:'unresolved',decisionAuthority:false};
 });
 return {version:'literal-quality-policy-v2',sourceId,sourceUrl,reviews,limitations:['visible-only-reading','solitary-pair-interpreted-as-no-shared-stem-competition','dragon-interpreted-as-chen-presence','ji-day-earth-not-covered-by-explicit-jia-clause','not-universal-necessary-condition','ren-commentary-exceptions-not-resolved','electronic-witness-variants'],decisionAuthority:false};
}
