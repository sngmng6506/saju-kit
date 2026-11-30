import {reviewHypotheticalThreats} from './hypothetical-threat-context.mjs';

export function reviewHypotheticalRescues(input={}){
 const base=reviewHypotheticalThreats(input);
 const empty=reason=>({version:'hypothetical-rescue-context-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 if(!['diagnostic','partial'].includes(base.status))return empty(base.reason??'upstream');
 const {shared}=base;
 const actors=new Map(shared.occurrences.map(a=>[a.occurrenceId,a]));
 const roots=new Map(shared.rootSlots.map(r=>[r.id,r]));
 const resource=id=>{
  const a=actors.get(id);
  if(!a)throw Error('missing occurrence');
  return a.position+':'+(a.layer==='visible'?'visible':'branch');
 };
 const distinct=(...ids)=>new Set(ids.map(resource)).size===ids.length;
 const reviews=[];
 for(const c of base.reviews){
  const h=base.base.reviews.find(r=>r.candidateId===c.candidateId);
  if(!h||h.target.id!==c.targetId||h.assumption.id!==c.assumptionId)return empty('candidate-binding');
  const external=new Set(h.externalRelations.map(e=>e.occurrenceId));
  const edges=shared.actions.filter(a=>external.has(a.from)&&external.has(a.to));
  const rescues=[];
  const add=(t,kind,refs,resources,facts)=>rescues.push({id:JSON.stringify([t.id,kind,...refs]),candidateId:c.candidateId,assumptionId:c.assumptionId,targetId:c.targetId,threatId:t.id,kind,refs,resources:[...new Set(resources)].sort(),facts,effective:null,status:'unresolved',evidenceForFormation:false});
  for(const t of c.threats){
   if(t.kind==='direct-control'||t.kind==='supply-interruption'){
    const controller=t.facts.controllerId,donor=t.facts.donorId;
    for(const e of edges.filter(a=>a.kind==='control'&&a.to===controller&&distinct(a.from,controller,...(donor?[donor]:[]))))
     add(t,'protection',[e.edgeId],[resource(e.from)],{helperId:e.from,natalEdgeId:e.edgeId,protectedThreatId:t.id});
    for(const e of edges.filter(a=>a.kind==='generate'&&a.from===controller&&distinct(controller,a.to,...(donor?[donor]:[])))){
     if(t.kind==='direct-control'&&c.supplyCandidates.includes(e.to))
      add(t,'mediation',[e.edgeId,e.to],[resource(e.to)],{intermediaryId:e.to,natalEdgeIds:[e.edgeId],virtualTargetLink:'generate'});
     if(t.kind==='supply-interruption')for(const next of edges.filter(a=>a.kind==='generate'&&a.from===e.to&&a.to===donor))
      add(t,'mediation',[e.edgeId,next.edgeId],[resource(e.to)],{intermediaryId:e.to,natalEdgeIds:[e.edgeId,next.edgeId],virtualTargetLink:null});
    }
    if(t.kind==='supply-interruption')for(const id of c.supplyCandidates.filter(id=>distinct(id,controller,donor)))
     add(t,'alternative-supply',[id],[resource(id)],{donorId:id,replacedDonorId:donor,virtualTargetLink:'generate'});
   }
   if(t.kind==='contested-target-root'){
    const original=roots.get(t.facts.rootId);
    if(!original)return empty('root-binding');
    const contested=new Set(c.threats.filter(q=>q.kind==='contested-target-root').map(q=>q.facts.rootId));
    for(const id of c.rootCandidateIds){
     const r=roots.get(id);
     if(!r)return empty('root-inventory');
     if(r.position===original.position||contested.has(id)||r.role==='residual')continue;
     add(t,'alternative-root',[id],[r.position+':branch'],{rootId:id,replacedRootId:original.id,hypotheticalAccess:null});
    }
   }
  }
  if(new Set(rescues.map(r=>r.id)).size!==rescues.length)return empty('duplicate-rescue');
  const groups=new Map();
  for(const r of rescues)for(const slot of r.resources){
   if(!groups.has(slot))groups.set(slot,[]);
   groups.get(slot).push(r.id);
  }
  reviews.push({candidateId:c.candidateId,assumptionId:c.assumptionId,targetId:c.targetId,rescues,
   sharedResources:[...groups].filter(([,ids])=>ids.length>1).map(([slot,rescueIds])=>({slot,rescueIds,allocation:null})),
   threatReviews:c.threats.map(t=>({threatId:t.id,rescueIds:rescues.filter(r=>r.threatId===t.id).map(r=>r.id),residualStatus:'unresolved'})),
   coverageComplete:false,maintenanceStatus:'unresolved',decisionAuthority:false});
 }
 return {version:'hypothetical-rescue-context-v1',status:base.status,base,reviews,
  limitations:['candidate-routes-only','shared-slot-not-capacity','virtual-target-access-unmodeled','no-actual-relief','no-formation-evidence'],decisionAuthority:false};
}
