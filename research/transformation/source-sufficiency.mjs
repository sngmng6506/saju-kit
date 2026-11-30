import {reviewSourceFormationContract} from './source-formation-contract.mjs';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
const sourceId='ditiansui-chanwei-original-note-literal-v2';
const earthReading='jia-ji-emended-visible-original-note-v1';
const otherReading='four-pairs-season-solitary-dragon-reading-v1';
const refs=['https://taodial.com/zh-hans/learn/classics/di-tian-sui/read/047/','https://guoxue3000.com/tw/books/378/chapters/51'];
const commonKeys=['seasonMatch','solitaryPair','chenPresent'];
const earthKeys=[...commonKeys,'monthOrHourPartner','uniqueJi','excludedVisibleStemsAbsent'];
export function reviewSourceSufficiency(input={}){
 const base=reviewSourceFormationContract(input);
 const empty=reason=>({version:'source-sufficiency-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 if(!['diagnostic','partial'].includes(base.status))return empty(base.reason??'upstream');
 const reviews=[];
 for(const c of base.reviews){
  const clause=c.clauses.find(x=>x.sourceId===sourceId&&x.kind==='literal-quality');
  if(!clause){
   reviews.push({candidateId:c.candidateId,status:'out-of-scope',formationStatus:'unresolved',decisionAuthority:false});continue;
  }
  const reading=c.target==='earth'?earthReading:otherReading;
  const keys=c.target==='earth'?earthKeys:commonKeys;
  const id=k=>JSON.stringify([c.candidateId,reading,k]);
  if(keys.some(k=>![true,false,null].includes(clause.observations[k])))return empty('predicate-inventory');
  const conclusion=id('reading-matched');
  const propositions=[...keys.map(k=>({id:id(k),subject:c.candidateId,kind:k,level:'observation'})),{id:conclusion,subject:c.candidateId,kind:'restricted-textual-sufficiency',level:'structural-hypothesis'}];
  const evidence=keys.filter(k=>clause.observations[k]!==null).map(k=>({id:id('fact:'+k),propositionId:id(k),sign:clause.observations[k]?'for':'against',applicability:'observed',refs:[{owner:sourceId,id:clause.id,field:k}]}));
  const rules=[{id:id('literal-conjunction'),policyId:reading,conclusion:{propositionId:conclusion,sign:'for'},premises:keys.map(k=>({propositionId:id(k),sign:'for'})),refs:refs.map(url=>({owner:sourceId,id:url,field:c.target==='earth'?'original-note-emended-reading':'original-note-season-solitary-dragon'})),applicability:'complete-only'}];
  // Failure of this reading is not opposition to genuine transformation.
  const proof=evaluateArguments({scope:base.status==='partial'?'partial':'complete',propositions,evidence,rules});
  if(proof.status!==base.status)return empty(proof.reason??'argument-evaluation');
  reviews.push({candidateId:c.candidateId,sourceId,reading,status:base.status,proof,propositions,evidence,rules,
   textualSufficiencyState:proof.judgments.find(j=>j.id===conclusion).state,
   textualMismatch:keys.some(k=>clause.observations[k]===false),
   formationStatus:'unresolved',actualSufficiency:null,decisionAuthority:false});
 }
 return {version:'source-sufficiency-v1',status:base.status,base,reviews,limitations:['earth-reading-restricted-to-jia-day','other-four-pairs-use-three-premises','dragon-interpreted-as-chen-presence-not-universal','emended-transcription-not-critical-edition','solitary-and-visible-interpretation','no-general-necessity','no-actual-formation-authority'],decisionAuthority:false};
}
