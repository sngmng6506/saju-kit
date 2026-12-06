// Target-specific context, not a proof of preservation or neutralization.
import {projectRescueArguments} from './joint-rescue-arguments-v1.mjs';
const key=JSON.stringify;
const fail=()=>{throw new Error('Invalid preservation evidence');};
const index=(xs,f)=>{if(!Array.isArray(xs))fail();const m=new Map(xs.map(x=>[f(x),x]));if(m.size!==xs.length)fail();return m;};
export function projectJointPreservation(review,sample,m){
 const o=projectRescueArguments(review,sample,m.roleCapacity,m.argumentReview);
 const {groundedSupply:s,pressureDependencyReview:d,interpositionPolicyReview:p}=m,n=m.interpositionReview.roleNeutral,status=m.roleCapacity.status;
 if([s,d,p,n].some(x=>x.status!==status||x.selectionAuthority!==false)||s.effectiveSupply!==null||d.effective!==null||p.effective!==null||n.effectConfirmed!==null||n.targetScope!=='all-visible-stems')fail();
 const actors=index(m.roleCapacity.occurrences,a=>a.id),supplies=index(s.occurrences,a=>a.id),contexts=index(n.pressureContexts,c=>c.targetId),pressures=index(d.pressures,x=>x.id),paths=index(p.paths,x=>x.pathId);
 const requirements=o.requirements.map(q=>{
  if(q.identity[0]==='effective-intervention')return q;
  const anchor=q.identity[0]==='preservation-under-anchor-binding';
  if(!anchor&&q.identity[0]!=='preservation-under-threat')fail();
  const target=anchor?q.identity[2]:q.identity[1],control=q.identity.at(-1),[,helper,controller]=control;
  const a=actors.get(target),h=actors.get(helper),c=actors.get(controller),supply=supplies.get(target);
  if(!a||!h||!c||!supply||supply.effectiveSupply!==null||supply.directRoot.preservationConfirmed!==null)fail();
  const base={...q,preservationContext:{targetId:target,anchorId:anchor?q.identity[1]:null,directRoot:structuredClone(supply.directRoot),groundedPathIds:[...supply.groundedPathIds],screenedPathIds:[...supply.screenedPathIds],targetPreserved:null,anchorPreserved:null}};
  if(a.layer!=='visible'||h.layer!=='visible'||c.layer!=='visible')return {...base,coverage:'outside-visible-preservation-scope'};
  const t=contexts.get(target),pressureId=key([c.position+':stem',a.position+':stem']),pathId=key(['protection',h.position+':stem',c.position+':stem',a.position+':stem']);
  const path=paths.get(pathId);
  if(!t||t.targetNodeId!==a.position+':stem'||t.allPressureResolved!==null||t.effective!==null||!path||path.helperId!==helper||path.controllerId!==controller||path.targetId!==target||path.pressureId!==pressureId||path.neutralizationConfirmed!==null||path.effective!==null)fail();
  const incoming=t.controllers.map(x=>{
   const id=key([x.controllerNodeId,t.targetNodeId]),v=pressures.get(id);
   if(!v||v.targetNodeId!==t.targetNodeId||v.controllerNodeId!==x.controllerNodeId||v.neutralizationConfirmed!==null||x.remainingPressureConfirmed!==null||key(v.candidatePathIds)!==key(x.candidatePathIds))fail();
   return {pressureId:id,classification:x.classification,dependencyState:v.dependencyState,candidatePathIds:[...v.candidatePathIds],screenedPathIds:[...v.screenedPathIds],boundThreat:id===pressureId,residualConfirmed:null};
  });
  if(incoming.filter(x=>x.boundThreat).length!==1||!incoming.find(x=>x.boundThreat).candidatePathIds.includes(pathId))fail();
  // Contacts on the exact target are observations, not new injury.
  const contacts=sample.contacts.filter(x=>x.affectedIds.includes(target)).map(x=>structuredClone(x));
  if(contacts.some(x=>x.effectConfirmed!==null))fail();
  return {...base,coverage:anchor?'target-context-only-anchor-unresolved':'exact-protection-context',preservationContext:{...base.preservationContext,protection:structuredClone(path),incoming,contacts}};
 });
 return {...o,version:'joint-preservation-research-v1',requirements};
}
