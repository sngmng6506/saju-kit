import {reviewRootDependencies} from './v58-root-dependency.mjs';
import {buildConditionalFormation,evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
import {countFormationCompletions} from './v58-formation-ambiguity.mjs';
const unique=xs=>[...new Set(xs)],inc=(o,k)=>o[k]=(o[k]??0)+1;
const key=(...xs)=>JSON.stringify(xs);
// Exclusion is limited to a visible actor's participation as a supply
// source or donor. It is NOT removal of a pillar, hidden bridge, or effect.
function availableSource(source,excluded){
 return source.supplies.every(p=>!excluded.has(p.actorId)&&(
 p.directRootIds.length>0||p.donors.some(d=>!excluded.has(d.actorId)&&d.physicalRootIds.length>0)
 ));
}
export function partitionAvailability(routes,excluded){
 const retained=[],lost=[],sourceReviews=[];
 for(const r of routes){
 const sources=r.sources.filter(s=>availableSource(s,excluded));
 (sources.length?retained:lost).push(r.routeId);
 sourceReviews.push({routeId:r.routeId,kind:r.kind,retainedSources:sources.map(s=>({type:s.type,ruleId:s.ruleId,witnessId:s.witnessId,alternativeId:s.alternativeId})),available:sources.length>0,actualEffect:null});
 }
 return {retained,lost,sourceReviews};
}
export function reviewSelectiveAvailability(formula,routes,actorId){
 const {retained,lost,sourceReviews}=partitionAvailability(routes,new Set([actorId]));
 const kinds=Object.fromEntries(['support','damage','rescue'].map(k=>[k,{retained:routes.filter(r=>r.kind===k&&retained.includes(r.routeId)).map(r=>r.routeId),lost:routes.filter(r=>r.kind===k&&lost.includes(r.routeId)).map(r=>r.routeId)}]));
 const positiveLost=kinds.support.lost.length+kinds.rescue.lost.length,damageLost=kinds.damage.lost.length;
 const category=!lost.length?'no-covered-loss':positiveLost&&damageLost?'mixed-role-loss':positiveLost?'positive-only-loss':'damage-only-loss';
 const baseline=evaluateConditionalFormation(formula,new Map(routes.map(r=>[r.routeId,true])),true);
 const retracted=evaluateConditionalFormation(formula,new Map(retained.map(id=>[id,true])),true);
 // A different, explicitly declared screen-gate model: all lost covered
 // routes are assumed false. Pending/uncovered routes remain unknown.
 // No such false assignment is made to the engine's actual effects.
 const gateAssumptions=new Map(lost.map(id=>[id,false]));
 const gate=countFormationCompletions(formula,gateAssumptions,true),unrestricted=countFormationCompletions(formula,new Map(),true);
 const gateState=gate.satisfied===gate.total?'modeled-conditions-satisfied':gate.blocked===gate.total?'modeled-condition-blocked':'modeled-conditions-unresolved';
 if(baseline.modeled!==null&&retracted.modeled!==null&&baseline.modeled!==retracted.modeled)throw Error('availability retraction reversed decision');
 return {actorId,category,kinds,retained,lost,sourceReviews,baselineState:baseline.state,retractedState:retracted.state,gateState,gate,unrestricted,actualRestriction:null,actualFormation:null};
}
export function reviewOpposingSupplyContacts(candidate,interaction,grounded){
 const byRoute=new Map(grounded.map(r=>[r.routeId,r]));
 const footprints=new Map(interaction.footprints.map(f=>[f.routeId,f]));
 const supplyActors=r=>unique(r.sources.flatMap(s=>s.supplies.flatMap(p=>[p.actorId,...p.donors.map(d=>d.actorId)])));
 const result=[];
 const positive=grounded.filter(r=>r.kind!=='damage'),damage=grounded.filter(r=>r.kind==='damage');
 for(const a of positive)for(const b of damage){
 const af=footprints.get(a.routeId),bf=footprints.get(b.routeId);if(!af||!bf)throw Error('availability footprint missing');
 const sharedSupplyActorIds=supplyActors(a).filter(id=>supplyActors(b).includes(id));
 const contacts=(from,to,ff,tf)=>ff.edges.filter(e=>e.kind==='control'&&supplyActors(to).includes(e.toActorId)).map(e=>({fromRouteId:from.routeId,toRouteId:to.routeId,controllerActorId:e.fromActorId,targetActorId:e.toActorId,edgeId:e.id,sharedExactEdge:tf.edges.some(x=>x.id===e.id),actualRestriction:null}));
 const edges=[...contacts(a,b,af,bf),...contacts(b,a,bf,af)];
 const actors=unique([...sharedSupplyActorIds,...edges.map(e=>e.targetActorId)]);
 if(!actors.length)continue;
 const scenarios=actors.map(actorId=>{
 const q=partitionAvailability([a,b],new Set([actorId]));
 const outcome=q.lost.includes(a.routeId)?q.lost.includes(b.routeId)?'both-lost':'positive-lost-damage-retained':q.lost.includes(b.routeId)?'damage-lost-positive-retained':'both-retained';
 return {actorId,outcome,actualEffect:null};
 });
 const exactRescue=candidate.routes.find(r=>r.id===a.routeId)?.threatRouteIds.includes(b.routeId)??false;
 result.push({positiveRouteId:a.routeId,damageRouteId:b.routeId,exactRescue,sharedSupplyActorIds,contacts:edges,scenarios,actualConflict:null});
 }
 for(const row of result)if(!byRoute.has(row.positiveRouteId)||!byRoute.has(row.damageRouteId))throw Error('availability pair missing');
 return result;
}
function bucket(){return {candidates:0,groundedRoutes:0,opposedPairs:0,exactRescuePairs:0,sharedSupplyPairs:0,contactPairs:0,sharedExactEdgeContacts:0,distinctControlContacts:0,pairScenarios:0,pairOutcomes:{},actorScenarios:0,actorCategories:{},candidatesWithSelectiveLoss:0,candidatesWithMixedLoss:0,retractionChanges:0,gateDecisive:0,gateDecisiveFromAmbiguous:0,gateBlockedFromAmbiguous:0,gateSatisfiedFromAmbiguous:0,byFamily:{}};}
export function createSelectiveAvailabilityAudit(){
 const current=bucket();let charts=0;
 return {observeChart(rows){
 charts++;
 const {packet}=rows.find(r=>r.current);
 if(!packet.completeHour||packet.missingLayers.length||!packet.legacy?.legacy?.legacy?.evidence)return;
 for(const c of packet.canonicalCandidates){
 const b=current;b.candidates++;const f=b.byFamily[c.family??'unclassified']??={candidates:0,opposedPairs:0,actorScenarios:0,gateDecisiveFromAmbiguous:0};f.candidates++;
 const grounded=reviewRootDependencies(packet,c);b.groundedRoutes+=grounded.length;
 const i=packet.interactionCandidates.find(x=>x.candidateId===c.candidateId);if(!i)throw Error('availability interaction missing');
 const pairs=reviewOpposingSupplyContacts(c,i,grounded);
 b.opposedPairs+=pairs.length;f.opposedPairs+=pairs.length;
 for(const pair of pairs){
 b.exactRescuePairs+=Number(pair.exactRescue);b.sharedSupplyPairs+=Number(pair.sharedSupplyActorIds.length>0);b.contactPairs+=Number(pair.contacts.length>0);
 b.sharedExactEdgeContacts+=pair.contacts.filter(x=>x.sharedExactEdge).length;b.distinctControlContacts+=pair.contacts.filter(x=>!x.sharedExactEdge).length;
 for(const s of pair.scenarios){b.pairScenarios++;inc(b.pairOutcomes,s.outcome);}
 }
 const actors=unique(pairs.flatMap(p=>p.scenarios.map(s=>s.actorId))),formula=buildConditionalFormation(c);
 let selective=false,mixed=false;
 for(const actorId of actors){
 const q=reviewSelectiveAvailability(formula,grounded,actorId);
 b.actorScenarios++;f.actorScenarios++;inc(b.actorCategories,q.category);
 selective||=['positive-only-loss','damage-only-loss'].includes(q.category);mixed||=q.category==='mixed-role-loss';
 b.retractionChanges+=Number(q.baselineState!==q.retractedState);
 const decided=q.gateState!=='modeled-conditions-unresolved',previous=q.unrestricted.satisfied===q.unrestricted.total||q.unrestricted.blocked===q.unrestricted.total;
 b.gateDecisive+=Number(decided);
 if(decided&&!previous){b.gateDecisiveFromAmbiguous++;f.gateDecisiveFromAmbiguous++;b.gateBlockedFromAmbiguous+=Number(q.gateState==='modeled-condition-blocked');b.gateSatisfiedFromAmbiguous+=Number(q.gateState==='modeled-conditions-satisfied');}
 }
 b.candidatesWithSelectiveLoss+=Number(selective);b.candidatesWithMixedLoss+=Number(mixed);
 }
 },summary(){return {charts,current,scope:'opposing-grounded-route-supply-availability-under-explicit-actor-exclusion-not-effect',actualFormation:null};}};
}
