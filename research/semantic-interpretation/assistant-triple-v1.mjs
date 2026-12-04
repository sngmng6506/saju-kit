import {observeAssistantNecessity} from '../../src/features/pattern/outcome-assistant.js';
// Research projection of canonical singleton masks. Without alternative
// anchor bindings, a witness lost under a union is lost under some singleton.
const visible=['visible:year','visible:month','visible:hour'];
const key=r=>JSON.stringify([r.ruleId,r.witnessId]);
const same=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));
export function projectTripleSupportDependencies(review,assistant){
 const base={version:'assistant-triple-support-v1',selectionAuthority:false,necessityConfirmed:null};
 const empty=(status,reason)=>({...base,status,reason,dependencies:[],skippedGroups:[]});
 if(!review||!assistant||review.candidateId!==assistant.candidateId)return empty('invalid-evidence','candidate');
 if(assistant.status==='partial')return empty('partial','missing-hour');
 if(assistant.status!=='diagnostic'||assistant.selectionAuthority!==false||assistant.necessityConfirmed!==null||!Array.isArray(assistant.candidates)||!Array.isArray(review.rules))return empty('invalid-evidence','contract');
 const cs=assistant.candidates;
 if(!same(cs.map(c=>c.occurrenceId),visible)||cs.some(c=>c.anchorAlias))return empty('out-of-scope','three-nonanchor-visible-candidates-required');
 const groups=cs[0].mask?.supportGroups;
 if(!Array.isArray(groups)||new Set(groups.map(g=>g.id)).size!==groups.length||cs.some(c=>!Array.isArray(c.mask?.supportGroups)||!same(c.mask.supportGroups.map(g=>g.id),groups.map(g=>g.id))))return empty('invalid-evidence','group-inventory');
 const expected=[...new Set(review.rules.filter(r=>r.kind==='support'&&r.impact!=='conditional-regulation-not-confirmed-support').flatMap(r=>r.witnesses.map(w=>JSON.stringify([r.id,w.roles.target??null]))))];
 if(!same(groups.map(g=>g.id),expected))return empty('invalid-evidence','incomplete-group-inventory');
 const dependencies=[],skippedGroups=[];
 for(const g of groups){
  const r=review.rules.find(r=>r.id===g.ruleId);
  const ws=r?.witnesses.filter(w=>(w.roles.target??null)===g.target);
  if(r?.kind!=='support'||r.impact==='conditional-regulation-not-confirmed-support'||!ws?.length||g.id!==JSON.stringify([g.ruleId,g.target]))return empty('invalid-evidence','group-binding');
  const refs=ws.map(w=>key({ruleId:r.id,witnessId:w.id}));
  if(new Set(refs).size!==refs.length)return empty('invalid-evidence','witness-identity');
  const rows=cs.map(c=>c.mask.supportGroups.find(x=>x.id===g.id));
  if(rows.some(x=>x.ruleId!==g.ruleId||x.target!==g.target||!Array.isArray(x.lost)||!Array.isArray(x.remaining)||!same([...x.lost,...x.remaining].map(key),refs)))return empty('invalid-evidence','mask-partition');
  if(visible.includes(g.target)||ws.some(w=>w.anchorBindings?.length)){skippedGroups.push({id:g.id,reason:visible.includes(g.target)?'target-masked':'anchor-alternatives'});continue;}
  const lost=rows.map(x=>x.lost.map(key));
  const covers=indices=>refs.every(id=>indices.some(i=>lost[i].includes(id)));
  if(covers([0,1,2])&&![[0,1],[0,2],[1,2]].some(covers))dependencies.push({groupId:g.id,ruleId:g.ruleId,target:g.target,occurrenceIds:[...visible],dependencyOrder:3,allObservedAlternativesLost:true,necessityConfirmed:null});
 }
 return {...base,status:'diagnostic',reason:null,dependencies,skippedGroups};
}

// Prefer canonical masks generated from the same review; do not accept caller-supplied
// mask partitions as proof of semantic correctness through this entry point.
export function reviewTripleSupportDependencies(review,compound,completeHour){
 try{
  if(typeof completeHour!=='boolean')throw Error('scope');
  return projectTripleSupportDependencies(review,observeAssistantNecessity(review,compound,completeHour));
 }catch{
  return {version:'assistant-triple-support-v1',selectionAuthority:false,necessityConfirmed:null,status:'invalid-evidence',reason:'canonical-mask-contract',dependencies:[],skippedGroups:[]};
 }
}
