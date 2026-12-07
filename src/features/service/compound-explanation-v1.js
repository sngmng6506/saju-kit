// Internal projection of trusted, request-local native diagnostics.
const key=(id,r)=>JSON.stringify([id,r.ruleId,r.witnessId]);
export function projectCompoundExplanation(packet,pattern){
 const base={version:'compound-explanation-v1-preview',scope:'natal-selected-ordinary-candidates',selectionAuthority:false,effective:null,limitations:['observed-mask-not-actual-loss','conditional-allocation-not-effective-formation','no-independent-supply-inference','no-global-priority']};
 if(packet.status!=='ordinary')return {...base,status:'out-of-scope',candidates:[]};
 const index=new Map(packet.routes.map(r=>[key(r.candidateId,r),r]));
 if(index.size!==packet.routes.length)throw Error('duplicate public route');
 const find=(xs,id)=>{const rows=(xs??[]).filter(x=>x.candidateId===id);if(rows.length!==1)throw Error('candidate binding');return rows[0];};
 const candidates=packet.units.map(unit=>{
  const id=unit.candidateId,a=find(pattern.assistantReview,id),m=find(pattern.efficacyReview.mechanismReview.candidates,id);
  if(a.status!=='diagnostic'||m.status!=='diagnostic')throw Error('diagnostic scope');
  const route=r=>{const x=index.get(key(id,r));if(!x)throw Error('route binding');return {routeId:x.id,state:x.state};};
  const group=g=>({groupId:g.id,targetId:g.target,state:g.state,lost:g.lost.map(route),remaining:g.remaining.map(route)});
  const threat=t=>({threat:route(t.threat),state:t.state,lost:t.lost.map(route),remaining:t.remaining.map(route)});
  const dependencies=a.candidates.filter(c=>c.observedRouteDependencyKeys.length).map(c=>({actorId:c.occurrenceId,anchorAlias:c.anchorAlias,roles:c.roles.map(r=>({role:r.role,kind:r.kind,...route(r)})),supportLosses:c.mask.supportGroups.filter(g=>g.state==='all-observed-alternatives-lost').map(group),recoveryLosses:c.mask.threats.filter(t=>t.state==='all-observed-alternatives-lost').map(threat),necessityConfirmed:null}));
  // Resolve native pair dependency identifiers using the same native groups;
  // never infer pair loss merely from a shared actor.
  const supportGroups=new Map(),threats=new Map();
  for(const c of a.candidates){
   for(const g of c.mask.supportGroups){const k='support:'+g.id,refs=[...g.lost,...g.remaining].map(route);supportGroups.set(k,{kind:'support',groupId:g.id,targetId:g.target,routes:refs});}
   for(const t of c.mask.threats){const k='threat:'+JSON.stringify([t.threat.ruleId,t.threat.witnessId]);threats.set(k,{kind:'recovery',threat:route(t.threat),routes:[...t.lost,...t.remaining].map(route)});}
  }
  const pairDependencies=a.pairDependencies.map(p=>({actorIds:[...p.occurrenceIds],groups:p.jointOnlyDependencyKeys.map(k=>{const g=supportGroups.get(k)??threats.get(k);if(!g)throw Error('pair group binding');return g;}),necessityConfirmed:null}));
  // Exact dictionary encoding: repeated opaque route IDs and obligation strings
  // are stored once per candidate, not truncated or semantically rewritten.
  const routeDictionary=[],obligationDictionary=[],routeIndex=new Map(),obligationIndex=new Map();
  const intern=(value,dict,index)=>{const k=JSON.stringify(value);if(!index.has(k)){index.set(k,dict.length);dict.push(value);}return index.get(k);};
  const routeRef=r=>intern(route(r),routeDictionary,routeIndex);
  const obligationRef=s=>intern(s,obligationDictionary,obligationIndex);
  const allocation=s=>{if(!s)return null;const ar=s.allocationReview;return {status:s.status,assumption:m.joint.search.assumption,searchStatus:ar.status,exhaustive:ar.exhaustive,feasibleCount:ar.feasibleCount,stopReason:ar.stopReason??null,frontier:ar.samples.filter(p=>ar.reviewFrontierIds.includes(p.id)).map(p=>({support:routeRef(p.support),rescues:p.rescues.map(routeRef),obligations:Object.fromEntries(Object.entries(p.obligations).map(([k,values])=>[k,values.map(obligationRef)])),netEffectConfirmed:null})),frontierScope:ar.frontierScope??null,selectedPlan:null};};
  const allocations={observed:allocation(m.joint.search?.observed),supportedOnly:allocation(m.joint.search?.supportedOnly)};
  return {candidateId:id,dependencies,pairDependencies,allocation:allocations,routeDictionary,obligationDictionary,effective:null};
 });
 return {...base,status:'diagnostic',candidates};
}
