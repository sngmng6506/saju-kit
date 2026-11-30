import {observeLiteralPredicates} from './literal-predicate-observation.mjs';
import {observeCompetition} from './competition.mjs';
import {evaluateTransformationQuality} from './transformation-quality.mjs';

const sourceId='ditiansui-chanwei-original-note-literal-v2';
const sourceUrl='https://taodial.com/zh-hans/learn/classics/di-tian-sui/read/047/';
const slots=['year','month','day','hour'];
export function reviewLiteralQualityPolicy({saju}={}){
 const stems=slots.map(k=>saju.pillars[k]?.stem??null);
 const branches=slots.map(k=>saju.pillars[k]?.branch??null);
 const competition=observeCompetition(stems);
 const reviews=competition.candidates.filter(c=>c.includesDay&&(c.target!=='earth'||stems[2]==='갑')).map(c=>{
  const predicates=observeLiteralPredicates({saju,competition,candidate:c});
  const values=Object.values(predicates);
  const literalStatus=values.includes(false)?'not-matched':values.includes(null)?'unresolved':'matched';
  const evidence=literalStatus==='matched'?[{id:c.id+'/literal',candidateId:c.id,sourceId,axis:'genuine',sign:'support',clauseRef:sourceUrl+'#original-note',observationRef:JSON.stringify([stems,branches,c.id])}]:[];
  return {candidateId:c.id,target:c.target,predicates,literalStatus,quality:evaluateTransformationQuality({candidateId:c.id,sourceId,evidence}),formationStatus:'unresolved',decisionAuthority:false};
 });
 return {version:'literal-quality-policy-v2',sourceId,sourceUrl,reviews,limitations:['visible-only-reading','solitary-pair-interpreted-as-no-shared-stem-competition','dragon-interpreted-as-chen-presence','ji-day-earth-not-covered-by-explicit-jia-clause','not-universal-necessary-condition','ren-commentary-exceptions-not-resolved','electronic-witness-variants'],decisionAuthority:false};
}
