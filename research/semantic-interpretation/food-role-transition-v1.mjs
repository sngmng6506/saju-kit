import {createRoleEvidence,edgeKey,hasEdge,key,validStates} from '../../src/features/pattern/outcome-role-contract.js';
const fail=()=>{throw new Error('Invalid food role transition evidence');};
const index=(xs,f)=>{if(!Array.isArray(xs)||xs.some(x=>!x))fail();const m=new Map(xs.map(x=>[f(x),x]));if(m.size!==xs.length)fail();return m;};
const source='https://www.diancangwang.cn/xuanxuewushu/03cf53eede8a/fad0eea062e7.html';
const wealthGods=['정재','편재'];
const conditions=(ids)=>ids.map(id=>({id,state:'unresolved'}));
// Internal research alternative over a trusted V10 result. No new family,
// native support/rescue witness, effective-force judgment or public policy.
export function projectFoodRoleTransitions(result){
 const m=result?.efficacyReview?.mechanismReview,complete=result?.completeHour;
 const status=complete?'diagnostic':'partial';
 if(result?.version!=='pattern-outcome-decision-v10'||typeof complete!=='boolean'||result.status!==status||result.integrity?.status!=='consistent'||result.selectionAuthority!==false||m?.selectionAuthority!==false||m.effective!==null)fail();
 const {roleCapacity:capacity,groundedSupply:supply,rootContext}=m;
 if([capacity,supply,rootContext].some(x=>x?.status!==status||x.selectionAuthority!==false)||supply.effectiveSupply!==null)fail();
 const actors=index(capacity.occurrences,a=>a.id),actions=index(supply.actions,a=>edgeKey(a.from,a.to,a.kind));
 if([...actors.values()].some(a=>a.effectiveForce!==null||a.layer==='visible'&&a.id!=='visible:'+a.position)||[...actions.values()].some(a=>!actors.has(a.from)||!actors.has(a.to)||a.edgeId!==a.from+'>'+a.to||!['generate','control'].includes(a.kind)||a.effective!==null||a.selectionAuthority!==false||!Array.isArray(a.contextBlockers)))fail();
 const day=actors.get('visible:day');if(!day?.dayReference||[...actors.values()].filter(a=>a.dayReference).length!==1)fail();
 const visible=[...actors.values()].filter(a=>a.layer==='visible'&&!a.dayReference);
 if(visible.length!==(complete?3:2)||new Set(visible.map(a=>a.position)).size!==visible.length)fail();
 const killing=visible.filter(a=>a.tenGod==='편관');
 const wealth=[...actors.values()].filter(a=>wealthGods.includes(a.tenGod)&&!a.dayReference);
 const visibleWealthIds=wealth.filter(a=>a.layer==='visible').map(a=>a.id),hiddenWealthIds=wealth.filter(a=>a.layer==='hidden').map(a=>a.id);
 const wealthScope={visibleState:visibleWealthIds.length?'observed':complete?'not-observed':'unknown-partial',visibleWealthIds,hiddenWealthIds,actualInterference:null};
 const candidates=index(m.candidates,c=>c.candidateId),reviews=index(result.reviews,q=>q.candidateId);
 if(candidates.size!==reviews.size||[...reviews.keys()].some(id=>!candidates.has(id)))fail();
 const rows=[],foodCandidates=[];
 const action=(from,to,kind)=>{const a=actions.get(edgeKey(from,to,kind));if(!a)fail();return {edgeId:a.edgeId,from,to,kind,sourceBasis:a.sourceBasis,targetAccess:a.targetAccess,contextBlockers:[...a.contextBlockers],generationScreen:a.generationScreen,controlComparison:structuredClone(a.controlComparison),effective:null};};
 for(const q of reviews.values()){
  if(q.family!=='food')continue;
  const c=candidates.get(q.candidateId);
  if(q.selectionAuthority!==false||c.selectionAuthority!==false||c.effective!==null||c.status!==status||!Array.isArray(q.anchorIds)||new Set(q.anchorIds).size!==q.anchorIds.length||q.anchorIds.some(id=>actors.get(id)?.tenGod!=='식신'))fail();
  const rules=index(q.rules,r=>r.id),food=rules.get('food-wealth'),owl=rules.get('food-owl'),rescue=rules.get('food-wealth-rescue');
  if(food?.kind!=='support'||owl?.kind!=='damage'||rescue?.kind!=='rescue'||rescue.threatRuleId!==owl.id||[food,owl,rescue].some(r=>r.effective!==null||!Array.isArray(r.witnesses)))fail();
  const ev=createRoleEvidence(q,capacity,c,{rootContext,flow:c.roleFlow});if(!ev)fail();
  const ref=(r,w)=>{const route=ev.routes.get(key(r.id,w.id));if(w.effective!==null||route?.effective!==null||!validStates.includes(route.status)||route.kind!==r.kind)fail();return {ruleId:r.id,witnessId:w.id,status:route.status};};
  const threats=index(owl.witnesses,w=>w.id);
  const checkFood=(w)=>{if(!q.anchorIds.includes(w.roles.target))fail();};
  for(const w of food.witnesses){checkFood(w);if(!wealthGods.includes(actors.get(w.roles.helper)?.tenGod)||!hasEdge(w,w.roles.target,w.roles.helper,'generate'))fail();ref(food,w);}
  for(const w of rescue.witnesses){const t=threats.get(w.threatWitnessId);if(!t||t.roles.target!==w.roles.target||t.roles.obstacle!==w.roles.obstacle||!wealthGods.includes(actors.get(w.roles.helper)?.tenGod)||!hasEdge(w,w.roles.helper,w.roles.obstacle,'control')||!hasEdge(w,w.roles.target,w.roles.helper,'generate'))fail();ref(rescue,w);}
  foodCandidates.push({candidateId:q.candidateId,foodWealth:food.witnesses.map(w=>ref(food,w)),foodProtection:rescue.witnesses.map(w=>ref(rescue,w))});
  for(const w of threats.values()){
   checkFood(w);const {target:f,obstacle:i}=w.roles;
   const resource=actors.get(i),threat=ref(owl,w);
   if(resource?.tenGod!=='편인'||!hasEdge(w,i,f,'control'))fail();
   if(resource.layer!=='visible')continue;
   for(const k of killing){
    if(!ev.distinct([f,i,k.id,day.id]))continue;
    const edges=[action(i,f,'control'),action(f,k.id,'control'),action(k.id,i,'generate'),action(i,day.id,'generate'),action(k.id,day.id,'control')];
    const rescues=rescue.witnesses.filter(a=>a.threatWitnessId===w.id).map(a=>({...ref(rescue,a),helperId:a.roles.helper}));
    const wealthPressure=wealth.filter(a=>actions.has(edgeKey(a.id,i,'control'))).map(a=>action(a.id,i,'control'));
    const id=JSON.stringify([q.candidateId,w.id,k.id]);
    rows.push({id,candidateId:q.candidateId,family:'food',objective:'replace-food-use-with-killing-resource-mediation',source,sourceScope:'food-family-conditional-alternative',foodId:f,resourceId:i,killingId:k.id,dayId:day.id,threat,edges,wealthScope:structuredClone(wealthScope),wealthPressure,
     scope:complete?'complete-structural-context':'partial-structural-context',conditionalStatus:'unresolved',
     requirements:conditions(['food-use-not-required','day-pressure-and-drain-burden','effective-killing-resource-day-mediation','remaining-killing-pressure-adequately-addressed','resource-function-preserved','wealth-interference-compatible','no-decisive-new-injury']),
     competingObjectives:[{id:'preserve-food-use',scope:'same-bound-threat',alternatives:rescues,requirements:conditions(['food-function-required','wealth-restraint-effective','food-function-preserved']),conditionalStatus:'unresolved'},{id:'moderate-excess-food',scope:'competing-reading-not-established',requirements:conditions(['food-excess-established','necessary-killing-control-preserved']),conditionalStatus:'unresolved'}],
     foodUseAbandoned:null,mediationConfirmed:null,competitionConfirmed:null,formationConfirmed:null,selectionAuthority:false,effective:null});
   }
  }
 }
 return {version:'food-role-transition-research-v1',status,foodCandidates,rows,selectionAuthority:false,selectedObjective:null,effective:null};
}
