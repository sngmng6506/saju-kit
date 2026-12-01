import {reviewGenerationJointScenario} from './generation-joint-scenario.mjs';
import {reviewGenerationResourceContext} from './generation-resource-context.mjs';
import {reviewDirectRootSharing} from './direct-root-sharing.mjs';
import {composeRecipientContext} from './recipient-context.mjs';
import {transformationObservation} from './request-observation.mjs';
import {reviewSharedThreatContext} from './shared-threat-context.mjs';
import {observeCombinationContext} from '../../src/features/pattern/outcome-combination-context.js';
import {buildActionDiagnostics} from '../../src/features/pattern/outcome-action-diagnostics.js';
import {inspectActionDiagnostics} from '../../src/features/pattern/outcome-action-diagnostic-contract.js';

export function reviewNatalActionProofs({saju,request}={}){
 const observation=transformationObservation(saju,request);
 const context=reviewSharedThreatContext({saju,request:observation});
 const stemForce=observation.stemForce(),completeHour=stemForce.completeHour;
 const expected=completeHour?'diagnostic':'partial';
 const empty=(reason,invalid=[])=>({version:'natal-action-proofs-v1',status:'invalid-evidence',reason,invalid,reviews:[],decisionAuthority:false});
 if(context.status!==expected)return empty('transformation-context');
 const prior={completeHour,stemForce,relativeForce:observation.relativeForce()};
 const formation=observation.formation(),combination=observeCombinationContext(prior,formation);
 if(combination.status!==expected)return empty('combination-context');
 // No ordinary-pattern or strength decision is imported.
 const diagnostics=buildActionDiagnostics(prior,formation,combination,null);
 const invalid=inspectActionDiagnostics(diagnostics,completeHour);
 if(invalid.length)return empty('action-diagnostics',invalid);
 const generation=diagnostics.generationSynthesis,control=diagnostics.controlSynthesis;
 const recipientContext=composeRecipientContext({generation,elementContext:diagnostics.elementContextReview,shared:context.shared});
 if(recipientContext.status!==expected)return empty('recipient-context',[recipientContext.reason]);
 const directRootSharing=reviewDirectRootSharing({shared:context.shared,recipientContext});
 if(directRootSharing.status!==expected)return empty('direct-root-sharing',[directRootSharing.reason]);
 const resourceReview=reviewGenerationResourceContext({recipientContext,replenishment:diagnostics.replenishmentReview,sourceId:'unasserted-research-baseline',premises:[]});
 if(resourceReview.status!==expected)return empty('generation-resource-context',[resourceReview.reason]);
 const {sharing:supplyPathSharing,...generationResourceBaseline}=resourceReview;
 const generationJointBaseline=reviewGenerationJointScenario({recipientContext,sourceId:'unasserted-research-baseline',premises:[]});
 if(generationJointBaseline.status!==expected)return empty('generation-joint-baseline',[generationJointBaseline.reason]);
 const resourceIds=new Set(generationResourceBaseline.actions.map(a=>a.edgeId));
 const scenarioIds=new Set(generationJointBaseline.actions.map(a=>a.edgeId));
 if(resourceIds.size!==recipientContext.actions.length||scenarioIds.size!==recipientContext.actions.length||recipientContext.actions.some(a=>!resourceIds.has(a.edgeId)||!scenarioIds.has(a.edgeId)))return empty('generation-scenario-coverage');
 const recipients=new Map(recipientContext.actions.map(a=>[a.edgeId,a]));
 const proofs=new Map();
 for(const [kind,owner] of [['generate',generation],['control',control]])for(const a of owner.actions){
  if(proofs.has(a.edgeId)||a.effective!==null||a.selectionAuthority!==false)return empty('proof-identity');
  proofs.set(a.edgeId,{kind,owner:owner.version,action:a});
 }
 const actors=new Map(context.shared.occurrences.map(a=>[a.occurrenceId,a]));
 const edges=new Map(context.shared.actions.map(a=>[a.edgeId,a]));
 if(edges.size!==context.shared.actions.length)return empty('edge-identity');
 for(const [id,p] of proofs){
  const e=edges.get(id),a=p.action;
  if(!e||e.kind!==p.kind||e.from!==a.from||e.to!==a.to||
    actors.get(a.from)?.layer!=='visible'||actors.get(a.to)?.layer!=='visible')return empty('proof-edge-binding');
  const open=p.kind==='generate'?[a.actualSupplyState,a.actualReleaseState,a.actualReceptionState,a.actualBenefitState]:[a.actualControlState,a.actualReliefState];
  if(open.some(s=>s!=='unresolved'))return empty('actual-effect-promoted');
 }
 const visible= [...edges.values()].filter(e=>actors.get(e.from)?.layer==='visible'&&actors.get(e.to)?.layer==='visible');
 if(visible.length!==proofs.size||visible.some(e=>!proofs.has(e.edgeId)))return empty('visible-proof-coverage');
 const bind=id=>{
  const p=proofs.get(id);
  return p?{edgeId:id,status:'bound',kind:p.kind,owner:p.owner,proof:p.action,scope:'natal-model-only',recipientContext:p.kind==='generate'?recipients.get(id):null,generationResourceRef:p.kind==='generate'?{owner:generationResourceBaseline.version,edgeId:id}:null,generationScenarioRef:p.kind==='generate'?{owner:generationJointBaseline.version,edgeId:id}:null,actualEffect:null}:
   {edgeId:id,status:'unmapped',reason:edges.has(id)?'outside-visible-synthesis':'edge-not-in-shared-inventory',actualEffect:null};
 };
 const reviews=context.reviews.map(c=>{
  const retention=context.retention.reviews.find(r=>r.candidateId===c.candidateId);
  const target=context.target.reviews.find(r=>r.candidateId===c.candidateId);
  const ids=[...new Set([...retention.participants.flatMap(p=>[...p.generating,...p.controlling,...p.outgoing].map(e=>e.edgeId)),...target.routes.map(e=>e.edgeId),
   ...[...c.threatBindings,...c.rescueBindings].flatMap(r=>r.paths.map(p=>p.ref)).filter(id=>id!==null)])].sort();
  const bindings=ids.map(bind);
  return {candidateId:c.candidateId,bindings,boundCount:bindings.filter(b=>b.status==='bound').length,
   unmappedCount:bindings.filter(b=>b.status==='unmapped').length,hypotheticalTargetEffect:null,decisionAuthority:false};
 });
 return {version:'natal-action-proofs-v1',status:expected,context,reviews,proofOwners:{generation,control},recipientContext,directRootSharing,supplyPathSharing,generationResourceBaseline,generationJointBaseline,decisionAuthority:false};
}
