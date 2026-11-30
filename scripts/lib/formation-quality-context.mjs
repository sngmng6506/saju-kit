// H6-N: quality hypotheses over literal endpoints and disjoint allocation candidates.
import {elementRelation} from '../../src/core/elements.js';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
export const FORMATION_QUALITY_VERSION='formation-quality-research-v1';
const key=(...xs)=>JSON.stringify(xs);
const screen=r=>r.features.allActorsAnchored&&r.features.allEdgesLocal&&!r.features.participantDependency;
const controls=(a,b)=>{const r=elementRelation(a,b);return r.type==='control'&&r.direction==='left-to-right';};
const shares=(a,b)=>a.some(x=>b.includes(x));
export function evaluateFormationQuality({baseline,candidate,routes,joint,competitors,completeHour}){
 if(baseline.candidateId!==candidate.id||baseline.target!==candidate.target||candidate.target===null)throw Error('candidate mismatch');
 const byId=new Map(routes.map(r=>[r.id,r]));
 if(byId.size!==routes.length)throw Error('duplicate route');
 const others=joint.nodes.filter(n=>n.id!==candidate.id&&n.layer==='stem'&&n.allocationEligible&&!shares(n.slots,candidate.slots)&&!joint.edges.some(e=>e.allocationExclusive&&[e.left,e.right].includes(n.id)&&[e.left,e.right].includes(candidate.id)));
 const issues=[];
 const direct=routes.filter(r=>r.purposes.includes('target-damage')||r.purposes.includes('generator-pressure'));
 for(const r of direct){
  const e=r.edges[0];
  if(r.edges.length!==1||e.type!=='control'||e.from!==r.actors[0].id||e.to!==r.recipient.id)throw Error('invalid pressure route');
  for(const kind of ['target-damage','generator-pressure'].filter(p=>r.purposes.includes(p)))issues.push({id:key(kind,r.id),kind,actorId:e.from,actorSlot:r.actors[0].slot,recipientId:e.to,pressureRouteId:r.id,screened:screen(r),assumedOtherCandidateId:null});
 }
 for(const c of competitors){
  const actorId=c.other+':stem',actorSlot='stem:'+c.other;
  if(candidate.slots.includes(actorSlot))throw Error('invalid competitor');
  issues.push({id:key('competition',c.id),kind:'competition',actorId,actorSlot,recipientId:c.shared+':stem',pressureRouteId:null,screened:c.flankingAdjacent,assumedOtherCandidateId:null});
 }
 // A different hypothetical target may attack the focal target. Never
 // create a literal graph edge or use it as an established pressure.
 for(const n of others.filter(n=>controls(n.target,candidate.target)))issues.push({id:key('other-transformation',n.id),kind:'other-transformation',actorId:null,actorSlot:null,recipientId:null,pressureRouteId:null,screened:false,assumedOtherCandidateId:n.id});
 if(new Set(issues.map(x=>x.id)).size!==issues.length)throw Error('duplicate issue');
 const result=issues.map(issue=>{
  const rescue=[];
  if(issue.actorId!==null){
   for(const r of routes){
    if(r.edges.length===1&&r.edges[0].type==='control'&&r.recipient.id===issue.actorId&&r.actors[0].id!==issue.recipientId)
     rescue.push({id:key('control',r.id),kind:'control',routeId:r.id,screened:screen(r),assumedCandidateId:null,effective:null});
    if(issue.kind==='target-damage'&&r.purposes.includes('mediation')&&r.actors[0].id===issue.actorId&&r.recipient.id===issue.recipientId&&r.edges.length===2&&r.edges.every(e=>e.type==='generate')&&new Set([...r.actors.map(a=>a.slot),r.recipient.slot]).size===3)
     rescue.push({id:key('mediation',r.id),kind:'mediation',routeId:r.id,screened:screen(r),assumedCandidateId:null,effective:null});
   }
   // Other compatible stem pair may bind the exact attacking/competing
   // visible occurrence. No automatic loss of its original function.
   for(const n of others.filter(n=>n.slots.includes(issue.actorSlot)))rescue.push({id:key('other-combination',n.id),kind:'other-combination',routeId:null,screened:false,assumedCandidateId:n.id,localContext:n.localContext,effective:null});
  }
  const propositions=[],evidence=[],rules=[];
  const prop=(id,level)=>propositions.push({id,kind:id,level,subject:issue.id});
  for(const id of ['pressure-context','rescue-context','conditional-rescue-context'])prop(id,'structural-hypothesis');
  function witness(id,conclusion,ref){
   prop(id,'observation');
   evidence.push({id:'fact:'+id,propositionId:id,sign:'for',applicability:'observed',refs:[ref]});
   rules.push({id:'rule:'+id,policyId:FORMATION_QUALITY_VERSION,premises:[{propositionId:id,sign:'for'}],conclusion:{propositionId:conclusion,sign:'for'},applicability:'observed',refs:[{owner:'quality-research-clause',id:conclusion,field:'structural-context'}]});
  }
  if(issue.screened)witness('screened-pressure','pressure-context',{owner:'quality-issue',id:issue.id,field:'screened'});
  for(const r of rescue)witness(r.id,r.screened?'rescue-context':'conditional-rescue-context',{owner:'quality-rescue',id:r.id,field:'kind'});
  const proof=evaluateArguments({scope:completeHour?'complete':'partial',propositions,evidence,rules});
  if(!['diagnostic','partial'].includes(proof.status))throw Error('quality proof '+proof.status);
  const states=Object.fromEntries(proof.judgments.filter(j=>j.level==='structural-hypothesis').map(j=>[j.id,j.state]));
  return {...issue,rescue,states,proof,damageConfirmed:null,rescueConfirmed:null};
 });
 const supported=result.filter(x=>x.states['pressure-context']==='supported');
 const screenedRescue=supported.filter(x=>x.states['rescue-context']==='supported');
 return {candidateId:candidate.id,target:candidate.target,formationState:baseline.formationState,conditionalFormation:baseline.conditionalFormation,
  issues:result,observedPressureIssueIds:supported.map(x=>x.id),screenedRescueIssueIds:screenedRescue.map(x=>x.id),
  pressureWithoutScreenedRescueIds:supported.filter(x=>!screenedRescue.includes(x)).map(x=>x.id),
  conditionalInteractions:result.filter(x=>x.assumedOtherCandidateId!==null).map(x=>x.id),
  qualityConclusion:null,damageConfirmed:null,rescueConfirmed:null,transformation:null,selectionAuthority:false};
}
