// Research only: structural matching does not imply interchangeable effects.
import {projectHiddenRouteAlternatives} from './hidden-route-alternatives-v1.mjs';
const key=JSON.stringify;
const fail=()=>{throw new Error('Invalid matched route context');};
const states=new Set(['supported','opposed','conflicting','unresolved']);
const ref=(r,w)=>key([r,w]);
const index=(xs,f)=>{const m=new Map(xs.map(x=>[f(x),x]));if(m.size!==xs.length)fail();return m;};
const edgeKey=e=>key([e.kind,e.from,e.to]);
export function projectHiddenRouteContext(saju,result){
 const base=projectHiddenRouteAlternatives(saju,result),m=result.efficacyReview.mechanismReview;
 const roots=index(m.rootContext.occurrences,x=>x.id),actions=index(m.groundedSupply.actions,edgeKey),byId=index(m.groundedSupply.actions,x=>x.edgeId);
 const rows=[];
 for(const row of base.rows)for(const alternative of row.alternatives){
  const c=result.reviews.find(c=>c.candidateId===row.candidateId),mc=m.candidates.find(c=>c.candidateId===row.candidateId);
  const mediation=row.ruleId==='killing-resource-day-mediation',rule=c.rules.find(r=>r.id===row.ruleId);
  const owner=mediation?index(mc.rolePriority.killingStrategies.mediation,x=>x.id):index(mc.routes,x=>ref(x.ruleId,x.witnessId));
  const read=id=>{const x=owner.get(mediation?id:ref(row.ruleId,id)),s=mediation?x?.conditionalStatus:x?.status;if(!states.has(s)||(mediation?x.effectConfirmed:x.effective)!==null)fail();return {status:s,conditions:(mediation?x.premises:x.conditions).map(p=>({id:p.id,state:p.state}))};};
  const original=read(row.witnessId), mapping=alternative.actors;
  const edges=row.individualEdges.map(e=>{const a=byId.get(e.actionId),b=actions.get(key([a.kind,mapping[a.from],mapping[a.to]]));if(!b||!e.alternatives.includes(b.edgeId)||a.effective!==null||b.effective!==null)fail();return {originalActionId:a.edgeId,alternativeActionId:b.edgeId,originalBasis:a.sourceBasis,alternativeBasis:b.sourceBasis,originalBlockers:[...a.contextBlockers],alternativeBlockers:[...b.contextBlockers],originalComparison:a.controlComparison,alternativeComparison:b.controlComparison,effective:null};});
  const rootSharing=alternative.rootProvenance.map(p=>{const a=roots.get(p.hiddenId),b=roots.get(p.visibleId);if(!a||!b||a.rootPreservedConfirmed!==null||b.rootPreservedConfirmed!==null||!b.roots.some(x=>x.id===p.hiddenId&&x.match==='exact-stem'))fail();const shared=a.uncontestedRootIds.filter(id=>b.uncontestedRootIds.includes(id));return {...p,commonUncontestedRootIds:shared,independentSupplyConfirmed:null};});
  // Anchors outside the mandatory route mapping remain unchanged. Compare
  // exact option signatures, not an existential route-level anchor flag.
  const anchorOptions=(w,map)=> (w?.anchorBindings??[]).map(b=>key([map(b.anchorId),b.targetId==null?null:map(b.targetId),b.basis,b.independentSlots??null,b.edge?[b.edge.kind,map(b.edge.from),map(b.edge.to)]:null])).sort();
  const originalWitness=rule?.witnesses.find(w=>w.id===row.witnessId);
  const originalAnchors=anchorOptions(originalWitness,id=>mapping[id]??id);
  const matches=alternative.ownerWitnessIds.map(id=>{const target=read(id),w=rule?.witnesses.find(w=>w.id===id);if(!mediation&&!w)fail();const targetAnchors=anchorOptions(w,id=>id);return {witnessId:id,context:target,statusEqual:original.status===target.status,anchorCoverage:mediation?'not-applicable':key(originalAnchors)===key(targetAnchors)?'same-mapped-options':'different-mapped-options',mappedOriginalAnchorOptions:originalAnchors,alternativeAnchorOptions:targetAnchors};});
  rows.push({candidateId:row.candidateId,ruleId:row.ruleId,witnessId:row.witnessId,actors:{...mapping},original,matches,edges,rootSharing,substitutionConfirmed:null,effective:null});
 }
 return {version:'hidden-route-context-research-v1',status:base.status,rows,selectionAuthority:false,substitutionConfirmed:null,effective:null};
}
