// Editorial evidence joins, not a new pattern, force or outcome judgment.
export const INTERPRETATION_INTERACTIONS_VERSION='interpretation-interactions-v1-preview';
const uniq=xs=>[...new Set(xs)];
const key=JSON.stringify;
const root='/modules/classicalPatterns/structureContrast';
const list=x=>Array.isArray(x)?x:[];
const edgeRelation=(a,b)=>{
 if(a.id===b.id)return 'shared-edge';
 if(a.from===b.to&&a.to===b.from)return 'reciprocal-contact';
 if(a.to===b.from||b.to===a.from)return 'directed-chain';
 if(a.to===b.to)return a.kind===b.kind?'shared-target':'different-action-shared-target';
 if(a.from===b.from)return 'shared-source';
 return null;
};
function surfaceConnections(r){
 const c=r.modules.classicalPatterns.structureContrast,brief=r.modules.interpretationBrief;
 const surface=new Map(brief.natal.surface.map((x,i)=>[x.patternId,{id:'surface:'+x.patternId,name:x.name,briefPointer:'/natal/surface/'+i,conditions:x.reviewConditions}]));
 const aliases=new Set(c.inventory.surfaceAliases.map(a=>a.occurrenceId));
 const byEdge=new Map(c.edgeReviews.map((e,i)=>[e.id,{...e,sourcePointer:root+'/edgeReviews/'+i}]));
 const patterns=c.functionalComparisons.flatMap((p,i)=>{
  if(!surface.has(p.patternId))return [];
  const es=new Map();
  for(const [j,w] of p.surfaceWitnesses.entries()){
   if(w.visibility!=='surface'||!w.actorIds.every(a=>aliases.has(a)))throw Error('surface witness scope mismatch');
   for(const id of w.edgeReviewIds){
    const e=byEdge.get(id);
    if(!e||!w.actorIds.includes(e.from)||!w.actorIds.includes(e.to))throw Error('surface witness edge mismatch');
    if(!es.has(id))es.set(id,{id,from:e.from,to:e.to,kind:e.kind,evidenceStatus:e.evidenceStatus,sourcePointer:e.sourcePointer,witnessPointers:[]});
    es.get(id).witnessPointers.push(root+'/functionalComparisons/'+i+'/surfaceWitnesses/'+j);
   }
  }
  return [{...surface.get(p.patternId),edges:[...es.values()]}];
 });
 const connections=[];
 for(let i=0;i<patterns.length;i++)for(let j=i+1;j<patterns.length;j++){
  const a=patterns[i],b=patterns[j],groups=new Map();
  for(const x of a.edges)for(const y of b.edges){
   const kind=edgeRelation(x,y);if(!kind)continue;
   if(!groups.has(kind))groups.set(kind,[]);
   groups.get(kind).push({leftEdgeId:x.id,rightEdgeId:y.id,sharedActorIds:uniq([x.from,x.to].filter(id=>id===y.from||id===y.to)),actualEffect:null});
  }
  for(const [kind,witnesses] of groups)connections.push({id:key([a.id,b.id,kind]),patternIds:[a.id,b.id],kind,witnesses,actualEffect:null});
 }
 // A closed directed triangle is an observable loop, never evidence of
 // successful feedback, amplification or cancellation. Require distinct edges,
 // distinct physical actors and at least two source patterns.
 const edges=new Map();
 for(const p of patterns)for(const e of p.edges){
  if(!edges.has(e.id))edges.set(e.id,{...e,patternIds:[]});
  edges.get(e.id).patternIds.push(p.id);
 }
 const cycles=[],seen=new Set(),all=[...edges.values()];
 for(const a of all)for(const b of all.filter(b=>b.from===a.to&&b.to!==a.from&&b.to!==a.to))for(const d of all.filter(d=>d.from===b.to&&d.to===a.from)){
  if(a.from===a.to||new Set([a.id,b.id,d.id]).size!==3)continue;
  const patternIds=uniq([a,b,d].flatMap(e=>e.patternIds));if(patternIds.length<2)continue;
  const id=key([a.id,b.id,d.id].sort());if(seen.has(id))continue;seen.add(id);
  cycles.push({id,patternIds,edgeIds:[a.id,b.id,d.id],actorIds:[a.from,b.from,d.from],actualEffect:null});
 }
 return {patterns,connections,cycles};
}
function temporalContexts(brief){
 return brief.frames.map((f,i)=>{
  const prefix='/frames/'+i,variants=[];
  for(const [j,v] of f.variants.entries()){
   const groups=[];
   for(const [kind,rows] of Object.entries(v.routeGroups))for(const [k,g] of rows.items.entries()){
    groups.push({kind,ruleId:g.ruleId,routeType:g.routeType,arrivalIds:g.arrivalIds,requiredTransitLayers:g.requiredTransitLayers,conditions:g.conditions,briefPointer:prefix+'/variants/'+j+'/routeGroups/'+kind+'/items/'+k,actualEffect:null});
   }
   const contrasts=[];
   for(const a of groups.filter(g=>g.kind==='support'||g.kind==='rescue'))for(const b of groups.filter(g=>g.kind==='damage')){
    const sameArrivalIds=a.arrivalIds.filter(id=>b.arrivalIds.includes(id));
    contrasts.push({positivePointer:a.briefPointer,damagePointer:b.briefPointer,sharedArrivalIds:sameArrivalIds,requiredTransitLayers:uniq([...a.requiredTransitLayers,...b.requiredTransitLayers]),kind:sameArrivalIds.length?'same-arrival-opposing-role-review':'distinct-arrival-conditional-contrast',actualEffect:null});
   }
   if(groups.length||v.specialLayers.length)variants.push({candidateId:v.candidateId,briefPointer:prefix+'/variants/'+j,groups,contrasts,omittedRouteGroups:Object.values(v.routeGroups).reduce((n,g)=>n+g.omitted,0),specialLayerPointers:v.specialLayers.map((_,k)=>prefix+'/variants/'+j+'/specialLayers/'+k),actualOutcome:null});
  }
  // Link exact hidden occurrence to existing latent witness examples, not
  // generic ten-god labels or potential activation by similar elements.
  const latentProjectionLinks=[];
  const declared=list(f.touqing?.projections?.items);
  for(const [p,projection] of declared.entries()){
   if(projection.state!=='new-external-exact-projection-observed')continue;
   for(const [k,x] of brief.natal.latent.entries()){
    if(!list(x.example?.actorIds).includes(projection.hiddenActorId))continue;
    latentProjectionLinks.push({latentPointer:'/natal/latent/'+k,projectionPointer:prefix+'/touqing/projections/items/'+p,hiddenActorId:projection.hiddenActorId,arrivalId:projection.arrivalId,requiredTransitLayers:projection.requiredTransitLayers,actualEffect:null});
   }
  }
  return {frameIndex:i,briefPointer:prefix,status:f.status,missingLayers:f.missingLayers,variants,latentProjectionLinks,touqingAvailable:!!f.touqing,touqingOmitted:f.touqing?.projections?.omitted??0,tensionPointers:f.tensions.items.map((_,k)=>prefix+'/tensions/items/'+k),omittedTensions:f.tensions.omitted,actualOutcome:null};
 });
}
export function projectInterpretationInteractions(r){
 const brief=r.modules.interpretationBrief;
 const base={version:INTERPRETATION_INTERACTIONS_VERSION,status:brief.status,sourceVersion:brief.version,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['editorial-exact-source-joins-not-new-judgment','surface-principal-alias-not-transparent-stem','shared-actor-or-edge-not-independent-evidence','directed-chain-or-cycle-not-effective-flow','conditional-contrast-not-actual-conflict','latent-links-limited-to-brief-examples','bounded-brief-omission-not-absence','no-event-or-strength-prediction']};
 if(!brief.natal)return {...base,natal:null,frames:[]};
 return {...base,natal:{...surfaceConnections(r),directionTensionPointers:brief.natal.directions.flatMap((d,i)=>d.crossTensions.length||d.withinHypothesisTensions.length?['/natal/directions/'+i]:[]),jointReviewPointers:brief.natal.jointReviews.items.map((_,i)=>'/natal/jointReviews/items/'+i),omittedJointReviews:brief.natal.jointReviews.omitted},frames:temporalContexts(brief)};
}
