import {createRoleEvidence,edgeKey,hasEdge,key,validStates} from '../../src/features/pattern/outcome-role-contract.js';
import {summarizeLocalityContext} from '../../scripts/lib/pattern-outcome-locality-audit.mjs';
const fail=()=>{throw new Error('Invalid food placement evidence');};
const index=(xs,f)=>{if(!Array.isArray(xs)||xs.some(x=>!x))fail();const m=new Map(xs.map(x=>[f(x),x]));if(m.size!==xs.length)fail();return m;};
const source='https://changxianyi.com/guji/ziping/nlc-continuation-text-review-20261005/shishen/';
const unknown=ids=>ids.map(id=>({id,state:'unresolved'}));
// Source-clause applicability only. Trusted internal V10 results, not a public evidence input.
export function projectFoodPlacementObjectives(result){
 const m=result?.efficacyReview?.mechanismReview,complete=result?.completeHour,status=complete?'diagnostic':'partial';
 if(result?.version!=='pattern-outcome-decision-v10'||typeof complete!=='boolean'||result.status!==status||result.integrity?.status!=='consistent'||result.selectionAuthority!==false||m?.selectionAuthority!==false||m.effective!==null)fail();
 const {roleCapacity:capacity,groundedSupply:supply,localityContext:locality}=m;
 if([capacity,supply,locality].some(x=>x?.status!==status||x.selectionAuthority!==false)||supply.effectiveSupply!==null)fail();
 // Reuse the independent locality audit rather than duplicate its positional inventory.
 if(summarizeLocalityContext({id:'food-placement'},m,!complete).errors.length)fail();
 const actors=index(capacity.occurrences,a=>a.id),actions=index(supply.actions,a=>edgeKey(a.from,a.to,a.kind)),relations=index(locality.relations,e=>e.edgeId);
 if([...actions.values()].some(a=>!actors.has(a.from)||!actors.has(a.to)||a.effective!==null||a.selectionAuthority!==false))fail();
 const candidates=index(m.candidates,c=>c.candidateId),reviews=index(result.reviews,q=>q.candidateId);
 if(candidates.size!==reviews.size||[...reviews.keys()].some(id=>!candidates.has(id)))fail();
 const killings=[...actors.values()].filter(a=>a.layer==='visible'&&!a.dayReference&&a.tenGod==='편관');
 const rows=[],foodCandidates=[];
 for(const q of reviews.values()){
  if(q.family!=='food'||q.status==='out-of-scope')continue;
  const c=candidates.get(q.candidateId),rule=q.rules.find(r=>r.id==='food-wealth');
  if(q.selectionAuthority!==false||c.selectionAuthority!==false||c.effective!==null||c.status!==status||rule?.kind!=='support'||rule.effective!==null||!Array.isArray(q.anchorIds)||q.anchorIds.some(id=>actors.get(id)?.tenGod!=='식신'))fail();
  const ev=createRoleEvidence(q,capacity,c,{flow:c.roleFlow});if(!ev)fail();
  const start=rows.length;
  for(const w of rule.witnesses){
   const {target:f,helper:v}=w.roles,food=actors.get(f),wealth=actors.get(v),route=ev.routes.get(key(rule.id,w.id));
   if(!q.anchorIds.includes(f)||food?.tenGod!=='식신'||!['정재','편재'].includes(wealth?.tenGod)||!hasEdge(w,f,v,'generate')||w.effective!==null||route?.effective!==null||!validStates.includes(route.status))fail();
   if(food.layer!=='visible'||wealth.layer!=='visible')continue;
   for(const k of killings){
    if(!ev.distinct([f,v,k.id]))continue;
    const es=[[f,v,'generate'],[v,k.id,'generate'],[f,k.id,'control']].map(e=>actions.get(edgeKey(...e)));
    if(es.some(e=>!e))fail();
    const loc=relations.get(es[1].edgeId);if(!loc)fail();
    const between=loc.intervenors.find(a=>a.id===f);
    const match=loc.order==='source-before-target'&&!!between&&between.roles.intervenorToSourceGenerate?.edgeId===es[0].edgeId&&between.roles.intervenorToTargetControl?.edgeId===es[2].edgeId;
    rows.push({id:JSON.stringify([q.candidateId,w.id,k.id]),candidateId:q.candidateId,family:'food',foodId:f,wealthId:v,killingId:k.id,support:{ruleId:rule.id,witnessId:w.id,status:route.status},edges:structuredClone(es),placement:{order:loc.order,foodIntervenes:!!between,clauseMatch:complete?match:null},ordinaryObjective:{id:'wealth-killing-pressure-review',conditionalStatus:'unresolved',requirements:unknown(['wealth-supply-effective','remaining-killing-pressure'])},exceptionObjective:{id:'food-wealth-with-positioned-killing',source,applicability:!complete?'unknown-partial':match?'matched':'not-matched',conditionalStatus:'unresolved',requirements:unknown(['food-function-required','food-wealth-supply-effective','food-killing-control-effective','wealth-killing-noninterference','necessary-functions-preserved','no-decisive-new-injury'])},effective:null,selectionAuthority:false});
   }
  }
  const found=rows.slice(start);
  foodCandidates.push({candidateId:q.candidateId,applicability:!complete?'unknown-partial':found.some(x=>x.placement.clauseMatch)?'matched':found.length?'not-matched':'no-visible-triad-observed',rowIds:found.map(x=>x.id)});
 }
 return {version:'food-placement-objective-research-v1',status,foodCandidates,rows,selectionAuthority:false,effective:null};
}
