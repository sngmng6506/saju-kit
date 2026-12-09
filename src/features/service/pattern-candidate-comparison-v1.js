import {analyzePatternRouteInteractions,PATTERN_ROUTE_INTERACTION_VERSION} from './pattern-route-interaction-v1.js';
import {analyzePatternPolicy} from '../pattern/pipeline.js';
import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
export const PATTERN_CANDIDATE_COMPARISON_VERSION='pattern-candidate-comparison-v1-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)],intersection=(a,b)=>a.filter(x=>b.includes(x));
const axes=['groundedSupportObserved','noUncoveredGroundedThreatObserved','noCrossRoleRestrictionContactObserved'];
// These axes describe review evidence, not pattern quality. The second
// and third express absence of a covered observation only, not safety.
export function compareCandidateReviewAxes(left,right,complete){
 const rows=axes.map(axis=>{
 const a=left[axis],b=right[axis];
 return {axis,left:a,right:b,relation:!complete||a===null||b===null?'unresolved':a===b?'same':a?'left-only':'right-only'};
 });
 const l=rows.some(r=>r.relation==='left-only'),r=rows.some(r=>r.relation==='right-only');
 return {axes:rows,relation:rows.some(r=>r.relation==='unresolved')?'unresolved':l&&r?'mixed-review-evidence':l?'left-review-axis-dominance':r?'right-review-axis-dominance':'same-review-axes',actualPreference:null};
}
export function analyzePatternCandidateComparison(input){
 if(!input||input.policy!==PATTERN_CANDIDATE_COMPARISON_VERSION||input.target!==undefined)throw new SajuError('pattern-candidate-comparison-input','격국 후보 비교 정책과 시점을 확인해 주세요.');
 const interaction=analyzePatternRouteInteractions({...input,policy:PATTERN_ROUTE_INTERACTION_VERSION});
 const synthesis=interaction.synthesis,base=synthesis.base,access=base.hidden.transit.access;
 // Use the frozen native preference policy, not an inferred order from
 // candidate IDs, witness counts, or the new comparison axes.
 const natal=analyzePatternPolicy({saju:getSaju(input.birth),birthBasis:input.birthBasis,policy:'pattern-useful-element-v10'},10);
 const selection=natal.selection,preference=natal.preference;
 const nativeCandidates=selection?.candidates??[];
 const frames=interaction.frames.map(f=>({index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const sy=synthesis.frames[f.index].scenarios[j],h=access.frames[f.index].scenarios[j],m=base.command.frames[f.index].scenarios[j],raw=access.capacity.v2.review.pattern.frames[f.index];
 if(key(s.activeLayers)!==key(sy.activeLayers)||key(s.activeLayers)!==key(h.activeLayers)||key(s.activeLayers)!==key(m.activeLayers))throw Error('candidate comparison scope mismatch');
 const candidates=nativeCandidates.map(n=>{
 const c=sy.candidates.find(x=>x.candidateId===n.id),i=s.candidates.find(x=>x.candidateId===n.id),p=raw.candidates.find(x=>x.candidateId===n.id);
 if(Boolean(c)!==Boolean(i)||Boolean(c)!==Boolean(p))throw Error('candidate comparison native graph mismatch');
 const monthHidden=h.hidden.filter(x=>x.monthAnchorPosition&&n.stems.includes(x.stem));
 const exactNatalProjectionActorIds=unique(monthHidden.flatMap(x=>x.bridges.filter(b=>b.match==='exact-stem'&&!b.dayReference&&b.scope==='natal').map(b=>b.actorId)));
 const exactTransitProjectionActorIds=unique(monthHidden.flatMap(x=>x.bridges.filter(b=>b.match==='exact-stem'&&!b.dayReference&&b.scope==='transit').map(b=>b.actorId)));
 const commandContexts=m.variants.map(v=>({hypothesisId:v.id,available:v.command!==null,exactMonthHiddenIds:intersection(monthHidden.map(x=>x.id),v.exactHiddenIds),sameElementMonthHiddenIds:intersection(monthHidden.map(x=>x.id),v.sameElementHiddenIds),actualEffect:null}));
 const observed=x=>x?true:s.completeScope?false:null;
 const reviewAxes={groundedSupportObserved:c?observed(c.supportRouteIds.length):null,noUncoveredGroundedThreatObserved:c&&s.completeScope?c.groundedThreatWithoutGroundedRescueIds.length===0:null,noCrossRoleRestrictionContactObserved:i&&s.completeScope?i.contactReviewPairs.length===0:null};
 const pendingThreatRouteIds=c?c.threats.filter(t=>!t.threatGrounded).map(t=>t.threatRouteId):[];
 return {candidateId:n.id,kind:n.kind,family:n.family,stems:n.stems,anchorIds:p?.anchorIds??[],nativePreferred:preference?.hypothesis?.candidateIds.includes(n.id)??false,graphCovered:Boolean(c),monthHiddenIds:monthHidden.map(x=>x.id),exactNatalProjectionActorIds,exactTransitProjectionActorIds,commandContexts,reviewAxes,supportRouteIds:c?.supportRouteIds??[],uncoveredGroundedThreatIds:c?.groundedThreatWithoutGroundedRescueIds??[],coveredGroundedThreatIds:c?.groundedThreatWithRescueIds??[],pendingThreatRouteIds,contactReviewPairs:i?.contactReviewPairs??[],groundedRouteIds:c?.routes.filter(r=>r.grounded).map(r=>r.id)??[],physicalRootIds:unique(i?.footprints.flatMap(x=>x.physicalRootIds)??[]),donorActorIds:unique(i?.footprints.flatMap(x=>x.donorActorIds)??[]),actualPreference:null};
 });
 const pairs=[];
 for(let a=0;a<candidates.length;a++)for(let b=a+1;b<candidates.length;b++){
 const l=candidates[a],r=candidates[b];
 const comparison=compareCandidateReviewAxes(l.reviewAxes,r.reviewAxes,s.completeScope&&l.graphCovered&&r.graphCovered);
 pairs.push({leftCandidateId:l.candidateId,rightCandidateId:r.candidateId,sameFamily:l.family!==null&&l.family===r.family,commonAnchorIds:intersection(l.anchorIds,r.anchorIds),commonGroundedRouteIds:intersection(l.groundedRouteIds,r.groundedRouteIds),sharedPhysicalRootIds:intersection(l.physicalRootIds,r.physicalRootIds),sharedDonorActorIds:intersection(l.donorActorIds,r.donorActorIds),...comparison});
 }
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,candidates,pairs,actualSelection:null};
 }),actualOutcome:null}));
 return {version:PATTERN_CANDIDATE_COMPARISON_VERSION,status:interaction.status,completeHour:interaction.completeHour,interaction,natal:{selection,preference},frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['native-preference-preserved-not-overridden','all-native-candidates-retained-including-out-of-graph','common-review-axes-not-classical-pattern-order','no-uncovered-grounded-threat-not-absence-of-threat','no-contact-not-effective-safety','same-family-aliases-not-votes','shared-root-not-independent-evidence','command-hypotheses-not-command-selection','no-actual-pattern-selection']};
}
