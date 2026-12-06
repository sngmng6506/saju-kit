// Research only: a consistent visible mapping is not role substitution.
import {projectHiddenExpression} from './hidden-expression-v1.mjs';
const key=JSON.stringify;
const ref=(ruleId,witnessId)=>key([ruleId,witnessId]);
const fail=()=>{throw new Error('Invalid hidden route evidence');};
const uniq=xs=>[...new Set(xs)].sort();
const same=(a,b)=>key(uniq(a))===key(uniq(b));
const edgeKey=e=>key([e.kind,e.from,e.to]);
const roleKey=r=>key(Object.entries(r).sort(([a],[b])=>a.localeCompare(b)));
const rules=new Set(['killing-food','killing-food-regulation','killing-wealth-removes-resource','food-wealth-rescue','officer-resource-rescue','wealth-secondary-officer-resource-rescue','resource-secondary-officer-resource-rescue']);
export function enumerateVisibleMappings(ids,edges,domains,actions){
 const result=[],actorIds=uniq(ids),mapping=new Map(),used=new Set();
 function visit(i){
  if(i===actorIds.length){
   const mapped=edges.map(e=>({kind:e.kind,from:mapping.get(e.from),to:mapping.get(e.to)}));
   if(mapped.every(e=>actions.has(edgeKey(e))))result.push({actors:Object.fromEntries(mapping),actionIds:uniq(mapped.map(e=>actions.get(edgeKey(e)).edgeId))});
   return;
  }
  const id=actorIds[i];
  for(const v of domains.get(id)??[]){
   if(used.has(v))continue;
   mapping.set(id,v);used.add(v);visit(i+1);used.delete(v);mapping.delete(id);
  }
 }
 visit(0);return result;
}
export function projectHiddenRouteAlternatives(saju,result){
 const m=result.efficacyReview?.mechanismReview;
 if(!m||result.selectionAuthority!==false||result.integrity?.status!=='consistent')fail();
 const expression=projectHiddenExpression(saju,m),actors=new Map(m.roleCapacity.occurrences.map(a=>[a.id,a])),slots=new Map(expression.slots.map(s=>[s.id,s]));
 const actions=new Map(m.groundedSupply.actions.map(a=>[edgeKey(a),a]));
 const domains=new Map([...actors].map(([id,a])=>[id,a.layer==='visible'?[id]:slots.get(id).projections.map(p=>p.visibleId)]));
 const rows=[];
 function inspect(candidateId,ruleId,witnessId,roles,edges,match){
  const ids=uniq([...Object.values(roles),...edges.flatMap(e=>[e.from,e.to])]);
  if(ids.some(id=>!actors.has(id))||edges.some(e=>!actions.has(edgeKey(e))||e.effective!==null))fail();
  if(!ids.some(id=>actors.get(id).layer==='hidden'))return;
  const alternatives=enumerateVisibleMappings(ids,edges,domains,actions).map(v=>({
   ...v,ownerWitnessIds:match(v.actors),
   rootProvenance:ids.filter(id=>slots.has(id)).map(id=>({hiddenId:id,visibleId:v.actors[id],rootState:slots.get(id).rootSlot.state,sharedRootConfirmed:null})),
   substitutionConfirmed:null,effective:null
  }));
  const individualEdges=edges.map(e=>({actionId:actions.get(edgeKey(e)).edgeId,alternatives:uniq((domains.get(e.from)??[]).flatMap(a=>(domains.get(e.to)??[]).flatMap(b=>{const x=actions.get(key([e.kind,a,b]));return x?[x.edgeId]:[]})))}));
  rows.push({candidateId,ruleId,witnessId,roles:{...roles},individualEdges,alternatives,coverage:alternatives.length?'consistent-visible-mapping':individualEdges.every(e=>e.alternatives.length)?'edgewise-only':'missing-edge-alternative',substitutionConfirmed:null,effective:null});
 }
 for(const review of result.reviews){
  const c=m.candidates.find(c=>c.candidateId===review.candidateId);if(!c)fail();
  const entries=new Map(review.rules.flatMap(r=>r.witnesses.map(w=>[ref(r.id,w.id),w])));
  for(const r of review.rules.filter(r=>rules.has(r.id)))for(const w of r.witnesses){
   const threat=r.kind==='rescue'?entries.get(ref(r.threatRuleId,w.threatWitnessId)):null;
   if(r.kind==='rescue'&&!threat)fail();
   const edges=[...new Map([...(threat?.edges??[]),...w.edges].map(e=>[edgeKey(e),e])).values()];
   // Scope is literal mandatory relations only; anchor options are not certified.
   if(edges.some(e=>!['control','generate'].includes(e.kind))||Object.values(w.roles).some(id=>!actors.has(id)))continue;
   inspect(review.candidateId,r.id,w.id,w.roles,edges,mapping=>r.witnesses.filter(v=>{
    const mappedRoles=Object.fromEntries(Object.entries(w.roles).map(([k,id])=>[k,mapping[id]]));
    if(roleKey(v.roles)!==roleKey(mappedRoles))return false;
    const t=r.kind==='rescue'?entries.get(ref(r.threatRuleId,v.threatWitnessId)):null;
    if(r.kind==='rescue'&&!t)return false;
    if(threat&&roleKey(t.roles)!==roleKey(Object.fromEntries(Object.entries(threat.roles).map(([k,id])=>[k,mapping[id]]))))return false;
    const mapped=edges.map(e=>key([e.kind,mapping[e.from],mapping[e.to]]));
    return same(mapped,[...(t?.edges??[]),...v.edges].map(edgeKey));
   }).map(v=>v.id));
  }
  const paths=c.roleFlow.mediationContexts;
  for(const p of paths){
   const roles={killing:p.killingId,resource:p.resourceId,day:p.dayId};
   inspect(review.candidateId,'killing-resource-day-mediation',p.id,roles,p.edges,mapping=>paths.filter(x=>x.killingId===mapping[p.killingId]&&x.resourceId===mapping[p.resourceId]&&x.dayId===mapping[p.dayId]).map(x=>x.id));
  }
 }
 return {version:'hidden-route-alternatives-research-v1',scope:'literal-mandatory-relations-same-candidate-owner-witness-check',status:expression.status,rows,selectionAuthority:false,substitutionConfirmed:null,effective:null};
}
