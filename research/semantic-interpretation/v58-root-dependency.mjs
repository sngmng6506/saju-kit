import {buildConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
import {diagnoseFormationAmbiguity} from './v58-formation-ambiguity.mjs';
const inc=(o,k)=>o[k]=(o[k]??0)+1;
export {singleRootCuts,reviewRootDependencies,reviewRootExclusionScenario} from '../../src/features/pattern/formation-supply-scenarios.js';
import {reviewRootDependencies,reviewRootExclusionScenario} from '../../src/features/pattern/formation-supply-scenarios.js';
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
