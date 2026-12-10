import {buildConditionalFormation,evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
import {minimalFormationConditions} from '../../src/features/pattern/minimal-formation-conditions.js';
// Exact combinatorial counts over V57's disjoint logical clauses.
// Equal enumeration is not a distribution of physical effects or predictive confidence.
const pow2=n=>1n<<BigInt(n),inc=(o,k)=>o[k]=(o[k]??0)+1;
function countFromCertificate(formula,assumptions,complete,certificate){
 const unknown=formula.variables.filter(id=>assumptions.get(id)==null).length,total=pow2(unknown);
 if(!complete)return {unknown,total:total.toString(),satisfied:'0',blocked:'0',unresolved:total.toString()};
 const open=certificate.clauses.filter(c=>c.state==='open');
 const n=open.reduce((a,c)=>a+c.satisfyChoices.length,0);
 if(n>unknown)throw Error('open literal count exceeds free variables');
 const nonblocked=certificate.clauses.some(c=>c.state==='blocked')?0n:open.reduce((p,c)=>p*(pow2(c.satisfyChoices.length)-1n),pow2(unknown-n));
 const missing=certificate.clauses.some(c=>c.state==='unmodeled');
 return {unknown,total:total.toString(),satisfied:(missing?0n:nonblocked).toString(),blocked:(total-nonblocked).toString(),unresolved:(missing?nonblocked:0n).toString()};
}
export function countFormationCompletions(formula,assumptions,complete=true){
 const cert=minimalFormationConditions(formula,assumptions,complete);
 return countFromCertificate(formula,assumptions,complete,cert);
}
const homogeneous=x=>x.satisfied===x.total?'satisfied':x.blocked===x.total?'blocked':x.unresolved===x.total?'unresolved':null;
export function diagnoseFormationAmbiguity(formula,assumptions,complete=true,{queryRoutes=true}={}){
 const evaluation=evaluateConditionalFormation(formula,assumptions,complete),cert=minimalFormationConditions(formula,assumptions,complete);
 const counts=countFromCertificate(formula,assumptions,complete,cert);
 const category=!complete?'scope-incomplete':counts.blocked===counts.total?'modeled-blocked':counts.satisfied===counts.total?'modeled-satisfied':evaluation.noEnumeratedSupport?(counts.blocked==='0'?'missing-support-no-modeled-block':'missing-support-with-possible-block'):'two-sided-model-ambiguity';
 const routes=[];
 if(queryRoutes&&complete&&homogeneous(counts)===null){
 for(const id of evaluation.unresolvedIds){
 if(assumptions.get(id)!=null)throw Error('unresolved route already assigned');
 const branch=v=>countFormationCompletions(formula,new Map([...assumptions,[id,v]]),complete);
 const yes=branch(true),no=branch(false);
 for(const k of ['total','satisfied','blocked','unresolved'])if(BigInt(yes[k])+BigInt(no[k])!==BigInt(counts[k]))throw Error('completion partition mismatch');
 // Each variable occurs once with fixed polarity. Its blocked-count difference
 // counts exactly the paired assignments whose Boolean block state changes.
 const delta=BigInt(yes.blocked)-BigInt(no.blocked),pivotalPairs=delta<0n?-delta:delta;
 const decisive=v=>['satisfied','blocked'].includes(homogeneous(v));
 routes.push({routeId:id,ifEffective:yes,ifIneffective:no,pivotalPairs:pivotalPairs.toString(),onePolarityDecisive:decisive(yes)||decisive(no),bothPolaritiesDecisive:decisive(yes)&&decisive(no),actualEffect:null});
 }
 }
 return {category,counts,routes,actualFormation:null};
}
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
