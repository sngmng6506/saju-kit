import {buildConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
// Exact combinatorial counts over V57's disjoint logical clauses.
// Equal enumeration is not a distribution of physical effects or predictive confidence.
const inc=(o,k)=>o[k]=(o[k]??0)+1;
export {countFormationCompletions,diagnoseFormationAmbiguity} from '../../src/features/pattern/formation-supply-scenarios.js';
import {diagnoseFormationAmbiguity} from '../../src/features/pattern/formation-supply-scenarios.js';
function bucket(){return {rows:0,categories:{},unresolvedBefore:{},oneQueryDecisiveRows:0,twoPolarityDecisiveRows:0,pivotalRoutes:0,queriedRoutes:0,noSingleDecisiveRows:0,byFamily:{}};}
function add(b,review,x,queryRoutes){
 b.rows++;inc(b.categories,x.category);const f=b.byFamily[review.family??'unclassified']??={rows:0,categories:{},oneQueryDecisiveRows:0,twoPolarityDecisiveRows:0};f.rows++;inc(f.categories,x.category);
 if(!queryRoutes||!['two-sided-model-ambiguity','missing-support-with-possible-block'].includes(x.category))return;
 inc(b.unresolvedBefore,x.category);b.queriedRoutes+=x.routes.length;b.pivotalRoutes+=x.routes.filter(r=>r.pivotalPairs!=='0').length;
 if(x.routes.some(r=>r.onePolarityDecisive)){b.oneQueryDecisiveRows++;f.oneQueryDecisiveRows++;}else b.noSingleDecisiveRows++;
 if(x.routes.some(r=>r.bothPolaritiesDecisive)){b.twoPolarityDecisiveRows++;f.twoPolarityDecisiveRows++;}
}
export function createFormationAmbiguityAudit(){
 const all={explicit:bucket(),groundedHypothesis:bucket()},current={explicit:bucket(),groundedHypothesis:bucket()};let charts=0;
 return {observeChart(rows){
 for(const {packet,current:isCurrent} of rows)for(const review of packet.candidateReviews){
 const c=packet.canonicalCandidates.find(x=>x.candidateId===review.candidateId);
 if(Boolean(c)!==review.graphCovered)throw Error('ambiguity graph scope mismatch');
 const complete=packet.completeHour&&!packet.missingLayers.length;
 for(const kind of ['explicit','groundedHypothesis']){
 const x=c?diagnoseFormationAmbiguity(buildConditionalFormation(c),new Map(kind==='explicit'?[]:c.routes.filter(r=>r.grounded).map(r=>[r.id,true])),complete,{queryRoutes:isCurrent}):{category:'graph-uncovered',routes:[]};
 add(all[kind],review,x,false);if(isCurrent)add(current[kind],review,x,true);
 }
 }
 charts++;
 },summary(){return {charts,all,current,scope:'exact-logical-completions-not-probabilities-or-feasible-physical-worlds',queryRouteScope:'current-available-layer-candidates-only',actualFormation:null};}};
}
