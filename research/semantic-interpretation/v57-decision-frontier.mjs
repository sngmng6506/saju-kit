import {indexDecisionEvidence,explainDecisionFrontier} from '../../src/features/pattern/decision-frontier.js';
export {collectDecisionLiterals,indexDecisionEvidence,explainDecisionFrontier} from '../../src/features/pattern/decision-frontier.js';
const inc=(o,k)=>o[k]=(o[k]??0)+1;
function bucket(){return {rows:0,rowsWithLiterals:0,literals:0,mandatoryLiterals:0,positiveLiterals:0,negativeLiterals:0,byEvidence:{},mandatoryByEvidence:{},byCondition:{},literalWithObservation:0,literalWithOpposedObservation:0,mandatoryWithObservation:0,unobservedOnly:0};}
function add(b,rows){
 b.rows++;if(rows.length)b.rowsWithLiterals++;
 for(const x of rows){
 b.literals++;inc(b.byEvidence,x.evidenceState);
 if(x.effective)b.positiveLiterals++;else b.negativeLiterals++;
 if(x.mandatoryForSatisfaction){b.mandatoryLiterals++;inc(b.mandatoryByEvidence,x.evidenceState);}
 const observed=x.observations.filter(c=>c.observation&&c.observation.truth!==null);
 if(observed.length){b.literalWithObservation++;if(x.mandatoryForSatisfaction)b.mandatoryWithObservation++;}
 else b.unobservedOnly++;
 if(x.opposedObservationIds.length)b.literalWithOpposedObservation++;
 for(const c of x.observations){const p=b.byCondition[c.condition]??={rows:0,observedTrue:0,observedFalse:0,unresolved:0};p.rows++;p[c.observation?.truth===true?'observedTrue':c.observation?.truth===false?'observedFalse':'unresolved']++;}
 }
}
export function createDecisionFrontierAudit(){
 const all={baseline:bucket(),target:bucket(),command:bucket()},current={baseline:bucket(),target:bucket(),command:bucket()};let charts=0;
 return {observeCandidate(packet,c,hidden,review,isCurrent){
 const index=indexDecisionEvidence(packet,c.candidateId,hidden);
 const observe=(kind,certificate,variantId)=>{const rows=explainDecisionFrontier(certificate.conditions,index,variantId);add(all[kind],rows);if(isCurrent)add(current[kind],rows);};
 observe('baseline',review.baselineCertificate,null);observe('target',review.targetCertificate,null);
 for(const v of review.commandReviews)observe('command',v.certificate,v.variantId);
 },finishChart(){charts++;},summary(){return {charts,all,current,scope:'minimal-assumption-evidence-frontier-not-effect-resolution',actualSelection:null};}};
}
