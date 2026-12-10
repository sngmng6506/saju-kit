import {buildConditionalFormation,evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
import {diagnoseFormationAmbiguity} from './v58-formation-ambiguity.mjs';
const unique=xs=>[...new Set(xs)],wk=w=>JSON.stringify([w.ruleId,w.witnessId]),inc=(o,k)=>o[k]=(o[k]??0)+1;
// A cut removes a physical root from the observed supply inventory only.
// Each grounded source is an alternative; within it every source endpoint
// needs some covered root or rooted generation, and projected bridges are mandatory.
export function singleRootCuts(sources){
 if(!sources.length)return [];
 const sourceCuts=sources.map(s=>{
 if(!s.requiredSupplies.length||s.requiredSupplies.some(a=>!a.length))throw Error('grounded source supply missing');
 return new Set([...s.mandatoryBridgeRoots,...s.requiredSupplies.flatMap(a=>unique(a).length===1?[a[0]]:[])]);
 });
 return [...sourceCuts[0]].filter(id=>sourceCuts.every(s=>s.has(id))).sort();
}
export function reviewRootDependencies(packet,candidate){
 const v3=packet.legacy,v2=v3.legacy;
 const original=v2.candidates.find(x=>x.candidateId===candidate.candidateId),projected=v3.projectedCandidates.find(x=>x.candidateId===candidate.candidateId);
 if(!original||!projected)throw Error('root dependency candidate missing');
 const profiles=new Map(v2.profiles.map(p=>[p.actorId,p]));
 const physical=new Map(v3.hidden.flatMap(h=>h.bridges.map(b=>[b.rootId,h.id])));
 const root=id=>{const h=physical.get(id);if(!h)throw Error('root dependency physical reference missing');return h;};
 const originalBy=new Map(original.witnesses.map(w=>[wk(w),w])),projectionBy=new Map(projected.witnesses.map(w=>[wk(w),w]));
 const basis=id=>{
 const p=profiles.get(id);if(!p)throw Error('root dependency profile missing');
 // All eligible rooted generation donors are retained, even when a direct
 // root currently wins the basis label. No recursive or peer supply.
 const direct=p.rootIds.map(root),donors=p.rootedGenerationIds.map(actorId=>{
 const d=profiles.get(actorId);if(!d||!d.rootIds.length||d.combinationContactIds.length)throw Error('root dependency donor mismatch');
 return {actorId,physicalRootIds:unique(d.rootIds.map(root))};
 });
 return {actorId:id,directRootIds:unique(direct),donors,coveredPhysicalRootIds:unique([...direct,...donors.flatMap(d=>d.physicalRootIds)])};
 };
 const rows=candidate.routes.filter(r=>r.grounded).map(r=>{
 const sources=r.sources.filter(s=>s.grounded).map(s=>{
 const w=s.type==='original'?originalBy.get(wk(s)):projectionBy.get(wk(s))?.alternatives.find(a=>a.id===s.alternativeId);
 if(!w||!w.edges.length||w.edges.some(e=>e.kind==='combine'))throw Error('unexpected grounded root dependency source');
 const supplies=unique(w.edges.map(e=>e.fromActorId)).map(basis);
 const mandatoryBridgeRoots=unique((s.type==='projection'?w.bridges:[]).map(b=>{
 if(!b.unclashedSubstantial||b.combinationContactIds.length)throw Error('grounded bridge screen mismatch');
 return root(b.rootId);
 }));
 const requiredSupplies=supplies.map(p=>p.coveredPhysicalRootIds);
 return {type:s.type,ruleId:s.ruleId,witnessId:s.witnessId,alternativeId:s.alternativeId,supplies,requiredSupplies,mandatoryBridgeRoots,singleRootCuts:singleRootCuts([{requiredSupplies,mandatoryBridgeRoots}])};
 });
 if(!sources.length)throw Error('grounded route source missing');
 const cuts=singleRootCuts(sources);
 return {routeId:r.id,kind:r.kind,sources,singleRootCuts:cuts,actualEffect:null};
 });
 return rows;
}
export function reviewRootExclusionScenario(formula,groundedRoutes,rootId,complete=true){
 const assumptions=new Map(groundedRoutes.map(r=>[r.routeId,true]));
 const before=evaluateConditionalFormation(formula,assumptions,complete);
 const lost=groundedRoutes.filter(r=>r.singleRootCuts.includes(rootId)).map(r=>r.routeId);
 // Loss of a screen retracts the optimistic assumption; it never creates false.
 for(const id of lost)assumptions.delete(id);
 const after=evaluateConditionalFormation(formula,assumptions,complete);
 if(before.modeled!==null&&after.modeled!==null&&before.modeled!==after.modeled)throw Error('retraction reversed decision');
 return {rootId,lostRouteIds:lost,before:before.state,after:after.state,actualFormation:null};
}
function bucket(){return {candidateRows:0,graphUncovered:0,incomplete:0,coveredComplete:0,groundedRoutes:0,fragileRoutes:0,robustToSingleCutRoutes:0,projectedBridgeCutRoutes:0,directWithDonorAlternatives:0,byKind:{},pivotalGroundedRoutes:0,fragilePivotalRoutes:0,distinctCandidateRootCuts:0,multiRouteRootCuts:0,changedCandidateRootCuts:0,changedCandidates:0,transitions:{}};}
export function createRootDependencyAudit(){
 const current=bucket();let charts=0;
 return {observeChart(rows){
 for(const {packet,current:isCurrent} of rows){if(!isCurrent)continue;
 for(const review of packet.candidateReviews){
 const b=current;b.candidateRows++;
 const c=packet.canonicalCandidates.find(x=>x.candidateId===review.candidateId);
 if(Boolean(c)!==review.graphCovered)throw Error('root dependency graph scope mismatch');
 if(!c){b.graphUncovered++;continue;}
 if(!packet.completeHour||packet.missingLayers.length){b.incomplete++;continue;}
 b.coveredComplete++;
 const formula=buildConditionalFormation(c),diag=diagnoseFormationAmbiguity(formula,new Map(),true);
 const pivotal=new Set(diag.routes.filter(r=>r.pivotalPairs!=='0').map(r=>r.routeId)),grounded=reviewRootDependencies(packet,c);
 const rootIds=new Set(grounded.flatMap(r=>r.singleRootCuts));
 for(const r of grounded){
 b.groundedRoutes++;const k=b.byKind[r.kind]??={routes:0,fragile:0};k.routes++;
 if(r.singleRootCuts.length){b.fragileRoutes++;k.fragile++;}else b.robustToSingleCutRoutes++;
 if(r.singleRootCuts.some(id=>r.sources.some(s=>s.mandatoryBridgeRoots.includes(id))))b.projectedBridgeCutRoutes++;
 if(r.sources.some(s=>s.supplies.some(p=>p.directRootIds.length&&p.donors.some(d=>d.physicalRootIds.some(id=>!p.directRootIds.includes(id))))))b.directWithDonorAlternatives++;
 if(pivotal.has(r.routeId)){b.pivotalGroundedRoutes++;if(r.singleRootCuts.length)b.fragilePivotalRoutes++;}
 }
 let changed=false;
 for(const rootId of rootIds){
 const r=reviewRootExclusionScenario(formula,grounded,rootId);
 b.distinctCandidateRootCuts++;if(r.lostRouteIds.length>1)b.multiRouteRootCuts++;
 inc(b.transitions,JSON.stringify([r.before,r.after]));
 if(r.before!==r.after){b.changedCandidateRootCuts++;changed=true;}
 }
 if(changed)b.changedCandidates++;
 }
 }
 charts++;
 },summary(){return {charts,current,scope:'single-physical-root-exclusion-from-covered-supply-screen-only',actualFormation:null};}};
}
