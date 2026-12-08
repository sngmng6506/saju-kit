import {analyzePalaceFunctional} from './palace-functional-v1.mjs';
import {analyzeRootDynamics} from '../../src/core/root-dynamics.js';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';
import {outcomeRules} from '../../src/features/pattern/outcome-rules.js';
import {stemCombination} from '../../src/core/relations.js';
const positions=['year','month','day','hour'];
export function analyzePalaceRelations(input){
 const result=analyzePalaceFunctional(input),p=result.unified.natal.packet;
 const base={version:'palace-relations-v1-research',status:p.status,functional:result,selectionAuthority:false,actualImpact:null,limitations:['directed-relation-not-effective-action','route-kind-not-edge-effect','co-participation-not-directed-witness','base-rule-edges-only','extension-rules-not-reconstructed','recovery-binding-not-cancellation','no-family-outcome']};
 if(p.status==='restricted')return {...base,edges:[],pairs:[],routeBindings:[],recoveries:[],tensions:[]};
 const saju={pillars:result.unified.chart.pillars},g=analyzeRootDynamics({saju}),f=analyzeStemForceEvidence({saju}),relative=observeRelativeForce(f);
 const actors=new Map(f.occurrences.map(a=>[a.id,a])),native=new Map(relative.edges.map(e=>[JSON.stringify([e.from,e.to,e.kind]),e]));
 const defs=new Map(['officer','wealth','resource','food','killing','hurting-officer','blade','peer'].flatMap(outcomeRules).map(d=>[d.id,d]));
 const edges=relative.edges.map(e=>({id:e.id,from:e.from,to:e.to,kind:e.kind,fromPosition:actors.get(e.from).position,toPosition:actors.get(e.to).position,screen:e.screen,blockers:e.blockers,effective:null}));
 const routeBindings=p.routes.map(r=>{
  const d=defs.get(r.ruleId);
  const bindings=(d?.edges??[]).map(([fromRole,toRole,kind])=>{
   const from=r.participants?.[fromRole]?.id??null,to=r.participants?.[toRole]?.id??null,a=actors.get(from),b=actors.get(to);
   const e=native.get(JSON.stringify([from,to,kind]));
   const combination=kind==='combine'&&a?.layer==='visible'&&b?.layer==='visible'&&!!stemCombination(a.stem,b.stem);
   return {fromRole,toRole,from,to,kind,fromPosition:a?.position??null,toPosition:b?.position??null,edgeId:e?.id??null,status:e?'native-relation-bound':combination?'literal-combination-observed':'unresolved',effective:null};
  });
  return {routeId:r.id,candidateId:r.candidateId,kind:r.kind,state:r.state,scope:!d?'extension-unmapped':d.edges.length?'base-rule-relation':'co-participation-only',bindings,effective:null};
 });
 const pairs=positions.flatMap((left,i)=>positions.slice(i+1).map(right=>{
  const lr=edges.filter(e=>e.fromPosition===left&&e.toPosition===right),rl=edges.filter(e=>e.fromPosition===right&&e.toPosition===left);
  const routeContexts=routeBindings.flatMap(r=>{
   const route=p.routes.find(q=>q.id===r.routeId),ps=Object.values(route.participants??{}).map(a=>actors.get(a?.id)?.position);
   if(!ps.includes(left)||!ps.includes(right))return [];
   const bindingIndices=r.bindings.flatMap((b,i)=>((b.fromPosition===left&&b.toPosition===right)||(b.fromPosition===right&&b.toPosition===left))&&b.status!=='unresolved'?[i]:[]);
   return [{routeId:r.routeId,bindingIndices,scope:bindingIndices.length?'directed-or-combination-context':'co-participation-only'}];
  });
  return {left,right,leftToRightEdgeIds:lr.map(e=>e.id),rightToLeftEdgeIds:rl.map(e=>e.id),routeContexts,effective:null};
 }));
 const routePositions=id=>[...new Set(Object.values(p.routes.find(r=>r.id===id)?.participants??{}).map(a=>actors.get(a?.id)?.position).filter(Boolean))];
 const recoveries=p.recoveryLinks.filter(l=>l.status==='linked').map(l=>({...l,threatPositions:routePositions(l.threatId),recoveryPositions:routePositions(l.recoveryId),actualImpact:null}));
 const tensions=p.conflictReview.flatMap(c=>c.roleTensions.map(t=>({...t,candidateId:c.candidateId,position:actors.get(t.actorId)?.position??null,positivePositions:routePositions(t.positiveRouteId),damagePositions:routePositions(t.damageRouteId)})));
 return {...base,edges,pairs,routeBindings,recoveries,tensions};
}
