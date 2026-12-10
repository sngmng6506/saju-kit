import {createDecisionFrontierAudit} from './v57-decision-frontier.mjs';
import {minimalFormationConditions,reviewCertificateInteractions} from './v57-minimal-formation-conditions.mjs';
// Research-only conditional logic over the existing canonical rule graph.
// Variables mean ASSUMED effective route, not observed structure or truth.
const key=JSON.stringify,unique=xs=>[...new Set(xs)],inc=(o,k)=>o[k]=(o[k]??0)+1;
const or=xs=>xs.includes(true)?true:xs.includes(null)?null:false;
const and=xs=>xs.includes(false)?false:xs.includes(null)?null:true;
const not=x=>x===null?null:!x;
export function buildConditionalFormation(c){
 const routes=new Map(c.routes.map(r=>[r.id,r]));
 if(routes.size!==c.routes.length)throw Error('duplicate canonical route');
 const supports=c.routes.filter(r=>r.kind==='support').map(r=>r.id);
 const threats=c.routes.filter(r=>r.kind==='damage').map(r=>({
 threatId:r.id,rescueIds:c.routes.filter(x=>x.kind==='rescue'&&x.threatRouteIds.includes(r.id)).map(x=>x.id)
 }));
 for(const r of c.routes.filter(r=>r.kind==='rescue')){
 if(r.threatRouteIds.length!==1||routes.get(r.threatRouteIds[0])?.kind!=='damage')throw Error('inexact rescue target');
 if(!Object.entries(routes.get(r.threatRouteIds[0]).roles).every(([role,id])=>r.roles[role]===id))throw Error('rescue inherited role mismatch');
 }
 if(c.threats&&key(threats.map(t=>[t.threatId,t.rescueIds]))!==key(c.threats.map(t=>[t.threatRouteId,t.rescueRouteIds])))throw Error('threat graph mismatch');
 return {candidateId:c.candidateId,supports,threats,variables:[...routes.keys()],actualFormation:null};
}
export function evaluateConditionalFormation(formula,assumptions,complete=true){
 const ids=new Set(formula.variables);
 for(const [id,v] of assumptions)if(!ids.has(id)||![true,false,null].includes(v))throw Error('invalid effect assumption');
 const read=id=>assumptions.get(id)??null;
 // No enumerated support is NOT proof that a pattern cannot form.
 const support=formula.supports.length?or(formula.supports.map(read)):null;
 const clauses=formula.threats.map(t=>{
 const threat=read(t.threatId),rescue=or(t.rescueIds.map(read));
 return {...t,threat,rescue,condition:or([not(threat),rescue])};
 });
 const modeled=and([support,...clauses.map(c=>c.condition)]);
 const unresolvedIds=unique([
 ...(support===null?formula.supports.filter(id=>read(id)===null):[]),
 ...clauses.filter(c=>c.condition===null).flatMap(c=>[
 ...(c.threat===null?[c.threatId]:[]),
 ...(c.rescue===null?c.rescueIds.filter(id=>read(id)===null):[])
 ])
 ]);
 return {support,clauses,modeled:complete?modeled:null,state:!complete?'scope-incomplete':modeled===true?'modeled-conditions-satisfied':modeled===false?'modeled-condition-blocked':'modeled-conditions-unresolved',
 unresolvedIds,uncoveredActiveThreatIds:clauses.filter(c=>c.condition===false).map(c=>c.threatId),noEnumeratedSupport:formula.supports.length===0,actualFormation:null};
}
// Deliberately optimistic hypothetical stress input: assume each
// covered route effective, leave all others unknown. Not a prediction,
// and not a claim that the assumptions can be jointly realized.
export function compareEvidenceAssumptions(c,hidden,complete,interaction){
 const formula=buildConditionalFormation(c),grounded=c.routes.filter(r=>r.grounded).map(r=>r.id),routeIds=new Set(formula.variables);
 const target=unique((hidden?.contexts??[]).map(r=>r.canonicalRouteId));
 const sources=hidden?.sourceCommand?.contexts??[];
 const validate=xs=>{if(xs.some(id=>!routeIds.has(id)))throw Error('conditional assumption route missing');};
 validate(target);validate(sources.map(r=>r.canonicalRouteId));
 const assumed=ids=>new Map(unique(ids).map(id=>[id,true]));
 const assume=ids=>evaluateConditionalFormation(formula,assumed(ids),complete);
 const certificate=ids=>{const a=assumed(ids),conditions=minimalFormationConditions(formula,a,complete);return {conditions,interaction:reviewCertificateInteractions(interaction,a,conditions)};};
 const baseline=assume(grounded),targetReview=assume([...grounded,...target]);
 // Do not combine mutually inconsistent command hypotheses, even when
 // they originate in the same textual source.
 const variants=unique(sources.flatMap(r=>r.variants.filter(v=>v.exact).map(v=>v.id)));
 const commandReviews=variants.map(variantId=>{
 const ids=unique(sources.filter(r=>r.variants.some(v=>v.id===variantId&&v.exact)).map(r=>r.canonicalRouteId));
 return {variantId,assumedSourceRouteIds:ids,result:assume([...grounded,...target,...ids]),certificate:certificate([...grounded,...target,...ids])};
 });
 // These are exact graph coverage changes, not actual rescue or efficacy.
 const threatCoverage=formula.threats.map(t=>({
 threatId:t.threatId,groundedThreat:grounded.includes(t.threatId),
 groundedRescueIds:t.rescueIds.filter(id=>grounded.includes(id)),
 conditionalTargetRescueIds:t.rescueIds.filter(id=>target.includes(id)&&!grounded.includes(id)),
 conditionalTargetThreat:target.includes(t.threatId)&&!grounded.includes(t.threatId)
 }));
 return {formula,baseline,targetReview,commandReviews,threatCoverage,baselineCertificate:certificate(grounded),targetCertificate:certificate([...grounded,...target]),actualFormation:null};
}
function bucket(){return {candidates:0,covered:0,baseline:{},target:{},targetTransitions:{},commandVariants:0,commandTransitions:{},targetChangedCandidates:0,commandChangedCandidates:0,groundedThreats:0,groundedThreatsWithoutGroundedRescue:0,newConditionalRescueCoverage:0,newConditionalThreats:0,groundedSupportAndDamage:0,modeledBaselineUnresolved:0,unresolvedClauseCounts:{},noEnumeratedSupport:0,certificates:{baseline:certificateBucket(),target:certificateBucket(),command:certificateBucket()}};}
function certificateBucket(){return {rows:0,satisfyPossible:0,blockPossible:0,bothPossible:0,minSatisfy:{},minBlock:{},maxCertificateCount:'0',alreadyAssumedContactRows:0,sharedRootRows:0,missingFootprintRows:0};}
function addCertificate(b,r){
 b.rows++;const s=r.conditions.satisfaction,d=r.conditions.blocking;
 if(s.possible){b.satisfyPossible++;inc(b.minSatisfy,String(s.minAdditionalAssignments));}
 if(d.possible){b.blockPossible++;inc(b.minBlock,String(d.minAdditionalAssignments));}
 if(s.possible&&d.possible)b.bothPossible++;
 if(BigInt(s.certificateCount)>BigInt(b.maxCertificateCount))b.maxCertificateCount=s.certificateCount;
 if(r.interaction.pairs.some(x=>x.bothAssumed&&x.restrictionContactObserved))b.alreadyAssumedContactRows++;
 if(r.interaction.pairs.some(x=>x.sharedPhysicalRootIds.length))b.sharedRootRows++;
 if(r.interaction.missingFootprintRouteIds.length)b.missingFootprintRows++;
}
function add(b,c,r){
 b.candidates++;if(!r)return;b.covered++;
 addCertificate(b.certificates.baseline,r.baselineCertificate);addCertificate(b.certificates.target,r.targetCertificate);for(const v of r.commandReviews)addCertificate(b.certificates.command,v.certificate);
 inc(b.baseline,r.baseline.state);inc(b.target,r.targetReview.state);
 inc(b.targetTransitions,key([r.baseline.state,r.targetReview.state]));
 if(r.baseline.state!==r.targetReview.state)b.targetChangedCandidates++;
 if(r.commandReviews.some(v=>v.result.state!==r.targetReview.state))b.commandChangedCandidates++;
 for(const v of r.commandReviews){b.commandVariants++;inc(b.commandTransitions,key([r.targetReview.state,v.result.state]));}
 if(r.baseline.noEnumeratedSupport)b.noEnumeratedSupport++;
 if(c.supportRouteIds.length&&c.groundedThreatIds.length)b.groundedSupportAndDamage++;
 if(r.baseline.state==='modeled-conditions-unresolved'){b.modeledBaselineUnresolved++;inc(b.unresolvedClauseCounts,String(r.baseline.clauses.filter(x=>x.condition===null).length));}
 for(const t of r.threatCoverage){
 if(t.groundedThreat){b.groundedThreats++;if(!t.groundedRescueIds.length){b.groundedThreatsWithoutGroundedRescue++;if(t.conditionalTargetRescueIds.length)b.newConditionalRescueCoverage++;}}
 if(t.conditionalTargetThreat)b.newConditionalThreats++;
 }
}
export function createConditionalFormationAudit(){
 const frontier=createDecisionFrontierAudit(),all=bucket(),current=bucket(),chartPresence={targetChanged:0,commandChanged:0,conditionalRescueCoverage:0};let charts=0;
 return {observeChart(rows){
 let target=false,command=false,rescue=false;
 for(const {packet,hidden,current:isCurrent} of rows){
 const complete=packet.completeHour&&!packet.missingLayers.length;
 for(const review of packet.candidateReviews){
 const c=packet.canonicalCandidates.find(x=>x.candidateId===review.candidateId);
 if(Boolean(c)!==review.graphCovered)throw Error('conditional formation candidate coverage mismatch');
 const h=hidden.candidates.find(x=>x.candidateId===review.candidateId);
 if(c&&!h)throw Error('conditional formation hidden candidate missing');
 const inter=packet.interactionCandidates.find(x=>x.candidateId===review.candidateId);
 const r=c?compareEvidenceAssumptions(c,h,complete,inter):null;
 add(all,c,r);if(isCurrent)add(current,c,r);if(r)frontier.observeCandidate(packet,c,h,r,isCurrent);
 if(r){if(r.baseline.state!==r.targetReview.state)target=true;if(r.commandReviews.some(v=>v.result.state!==r.targetReview.state))command=true;if(r.threatCoverage.some(t=>t.groundedThreat&&!t.groundedRescueIds.length&&t.conditionalTargetRescueIds.length))rescue=true;}
 }
 }
 if(target)chartPresence.targetChanged++;if(command)chartPresence.commandChanged++;if(rescue)chartPresence.conditionalRescueCoverage++;frontier.finishChart();charts++;
 },summary(){return {charts,all,current,chartPresence,frontier:frontier.summary(),scope:'hypothetical-effect-assumptions-on-enumerated-rule-graph-not-actual-formation',actualSelection:null};}};
}
