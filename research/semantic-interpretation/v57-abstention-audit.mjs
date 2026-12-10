import {joinProjectionDomain} from './v57-projection-domain.mjs';
// V57-1 research-only audit. A structural screen is not a classical
// condition or an actual efficacy label. Keep those denominators separate.
const key=JSON.stringify,unique=xs=>[...new Set(xs)],wk=w=>key([w.ruleId,w.witnessId]);
const grounded=new Set(['direct-root-route','route-with-indirect-supply']);
const inc=(o,k)=>o[k]=(o[k]??0)+1;
export function diagnoseOriginalWitness(w,projected,complete){
 if(projected&&(w.ruleId!==projected.ruleId||w.witnessId!==projected.witnessId))throw Error('abstention witness mismatch');
 const basis=grounded.has(w.state),alternatives=projected?.alternatives??[];
 const projectionGrounded=alternatives.some(a=>a.state==='projected-route-grounded');
 const blockers=[];
 if(!complete)blockers.push('incomplete-chart-or-requested-layers');
 if(!w.edges.length)blockers.push('no-directed-edge');
 // Inspect endpoints, not all contextual roles: an inherited hidden role
 // can be present without being an endpoint of a grounded remedy edge.
 if(w.edges.some(e=>e.sourceBasis==null||e.targetBasis==null))blockers.push('hidden-edge-endpoint');
 if(w.edges.some(e=>e.kind!=='combine'&&e.sourceBasis!=null&&!['direct-root-observed','rooted-generation-observed'].includes(e.sourceBasis)))blockers.push('visible-source-supply-unresolved');
 if(w.edges.some(e=>e.kind==='combine'))blockers.push('combination-effect-review');
 if(projected?.hiddenRoles.length&&!alternatives.length)blockers.push('no-joint-exact-projection-observed');
 if(alternatives.some(a=>a.state==='projection-context-review'))blockers.push('projected-bridge-context-review');
 if(alternatives.some(a=>a.state==='supply-unresolved'))blockers.push('projected-source-supply-unresolved');
 const nextReview=!complete?'scope-completion':basis?'classical-effect-conditions':projectionGrounded?'grounded-alternative-already-available':w.state==='co-presence-only'?'rule-direction-coverage-review':w.state==='combination-review'?'combination-effect-model':blockers.includes('hidden-edge-endpoint')?'hidden-access-and-role-conditions':blockers.includes('visible-source-supply-unresolved')?'supply-condition-model':'other-structural-review';
 return {state:w.state,basis,projectionCovered:projected!==null,projectionGrounded,blockers,nextReview,classicalConditions:unique(w.unresolvedClassicalConditions),actualEffect:null};
}
export function diagnoseCandidate(c,method,complete){
 const blockers=[];
 if(!complete)blockers.push('incomplete-chart-or-requested-layers');
 if(!c.graphCovered)blockers.push('outside-covered-pattern-graph');
 else{
 if(!c.supportRouteIds.length)blockers.push('no-grounded-support-observed');
 if(c.pendingThreatRouteIds.length)blockers.push('pending-threat-basis');
 if(c.uncoveredGroundedThreatIds.length)blockers.push('grounded-threat-without-grounded-rescue');
 if(c.coveredGroundedThreatIds.length)blockers.push('grounded-rescue-effect-unconfirmed');
 if(c.contactReviewPairs.length)blockers.push('cross-role-contact-review');
 }
 // No absence on partial scope is used as evidence of failure.
 const primary=!complete?'scope-completion':!c.graphCovered?'graph-coverage-review':!c.supportRouteIds.length?'support-basis-review':c.uncoveredGroundedThreatIds.length?'uncovered-threat-review':c.contactReviewPairs.length?'cross-role-contact-review':c.pendingThreatRouteIds.length?'pending-threat-review':c.coveredGroundedThreatIds.length?'rescue-effect-review':'structural-context-available-effect-unconfirmed';
 return {primary,blockers,obligations:unique(method.obligations),actualSelection:null};
}
function bucket(){return {scenarios:0,witnesses:0,hiddenWitnesses:0,visibleOnlyWitnesses:0,groundedOriginal:0,groundedAlternativeOnly:0,states:{},nextReview:{},structuralBlockers:{},classicalConditions:{},candidateRows:0,candidatePrimary:{},candidateBlockers:{},methodObligations:{},byFamily:{},nativePreferredRows:0,nativePreferredPrimary:{}};}
function add(b,row){
 b.scenarios++;
 for(const c of row.candidates){
 b.candidateRows++;inc(b.candidatePrimary,c.d.primary);for(const x of c.d.blockers)inc(b.candidateBlockers,x);for(const x of c.d.obligations)inc(b.methodObligations,x);
 if(c.nativePreferred){b.nativePreferredRows++;inc(b.nativePreferredPrimary,c.d.primary);}
 const family=c.family??'unclassified';const f=b.byFamily[family]??={candidates:0,witnesses:0,groundedOriginal:0,groundedAlternativeOnly:0,primary:{},nextReview:{}};
 f.candidates++;inc(f.primary,c.d.primary);
 for(const w of c.witnesses){
 b.witnesses++;f.witnesses++;if(w.projectionCovered)b.hiddenWitnesses++;else b.visibleOnlyWitnesses++;if(w.basis){b.groundedOriginal++;f.groundedOriginal++;}else if(w.projectionGrounded){b.groundedAlternativeOnly++;f.groundedAlternativeOnly++;}
 inc(b.states,w.state);inc(b.nextReview,w.nextReview);inc(f.nextReview,w.nextReview);for(const x of w.blockers)inc(b.structuralBlockers,x);for(const x of w.classicalConditions)inc(b.classicalConditions,x);
 }
 }
}
export function createAbstentionAudit(){
 const all=bucket(),current=bucket(),chartPresence={witnessNextReview:{},candidatePrimary:{},classicalConditions:{}};
 let charts=0;
 return {observeChart(result){
 const classical=result.transit.base.base.base,method=classical.resource.base.synthesis,canonical=method.comparison.interaction.synthesis,v3=canonical.base,capacity=v3.hidden.transit.access.capacity;
 const seen={witnessNextReview:new Set(),candidatePrimary:new Set(),classicalConditions:new Set()};
 for(const f of method.frames)for(const [j,s] of f.scenarios.entries()){
 const cmp=method.comparison.frames[f.index].scenarios[j],cap=capacity.frames[f.index].scenarios[j],pr=v3.hidden.frames[f.index].scenarios[j],access=v3.hidden.transit.access.frames[f.index].scenarios[j],raw=capacity.v2.review.pattern.frames[f.index];
 if([cmp,cap,pr,access].some(x=>key(x.activeLayers)!==key(s.activeLayers)))throw Error('abstention scope mismatch');
 const candidates=cmp.candidates.map(c=>{
 const m=s.candidates.find(x=>x.candidateId===c.candidateId);if(!m)throw Error('abstention candidate missing');
 const old=cap.candidates.find(x=>x.candidateId===c.candidateId),projected=pr.candidates.find(x=>x.candidateId===c.candidateId);
 if(Boolean(old)!==Boolean(projected)||Boolean(old)!==c.graphCovered)throw Error('abstention graph mismatch');
 const native=raw.candidates.find(x=>x.candidateId===c.candidateId);
 if(Boolean(native)!==Boolean(old))throw Error('abstention raw candidate mismatch');
 const witnesses=old?joinProjectionDomain(old,projected,native,access.hidden).map(({original,projected})=>diagnoseOriginalWitness(original,projected,s.completeScope)):[];
 const d=diagnoseCandidate(c,m,s.completeScope);
 for(const w of witnesses){seen.witnessNextReview.add(w.nextReview);for(const x of w.classicalConditions)seen.classicalConditions.add(x);}
 seen.candidatePrimary.add(d.primary);
 return {family:c.family,nativePreferred:c.nativePreferred,witnesses,d};
 });
 const row={candidates};add(all,row);if(j===f.scenarios.length-1)add(current,row);
 }
 for(const [k,values] of Object.entries(seen))for(const v of values)inc(chartPresence[k],v);
 charts++;
 },summary(){return {charts,all,current,chartPresence,scope:'retained-synthetic-panel-not-efficacy-or-independent-gold',denominators:{all:'chart-target-layer-candidate-witness',current:'chart-target-full-available-layer-set-candidate-witness',chartPresence:'chart-with-at-least-one-observation',blockers:'nonexclusive-per-row',nextReview:'exclusive-engineering-triage-not-classical-priority'},actualSelection:null};}};
}
