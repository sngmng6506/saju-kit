import {reviewUnifiedActionScenario} from './unified-action-scenario.mjs';
import {reviewCompoundActionContext} from './compound-action-context.mjs';
import {reviewCompoundCycles} from './compound-cycle-review.mjs';
import {reviewDirectRootSharing} from './direct-root-sharing.mjs';
import {composeActionElementContexts} from './action-element-context.mjs';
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
 const environments=composeActionElementContexts({generation,control,elementContext:diagnostics.elementContextReview,shared:context.shared});
 if(environments.status!==expected)return empty('action-element-contexts',[environments.reason]);
 const {recipientContext,controlContext}=environments;
 const unified=reviewUnifiedActionScenario({recipientContext,replenishment:diagnostics.replenishmentReview,controlContext,control,interpositionPolicy:diagnostics.interpositionPolicyReview,shared:context.shared,sourceId:'unasserted-research-baseline',premises:[]});
 if(unified.status!==expected)return empty('unified-action-baseline',[unified.reason]);
 const compoundActionContext=reviewCompoundActionContext({native:diagnostics.interactionDependencies,shared:context.shared,unified});
 if(compoundActionContext.status!==expected)return empty('compound-action-context',[compoundActionContext.reason]);
 const compoundCycleReview=reviewCompoundCycles({compound:compoundActionContext,native:diagnostics.interactionDependencies,pressure:diagnostics.pressureDependencyReview});
 if(compoundCycleReview.status!==expected)return empty('compound-cycle-review',[compoundCycleReview.reason]);
 const {generation:combined,controls:integratedControl,bridge:mediationBridgeBaseline,...unifiedActionBaseline}=unified;
 const {operation:controlOperationReview,relief:controlReliefBaseline,...controlIntegratedBaseline}=integratedControl;
 const {resistance:controlResistanceBaseline,...controlOperationBaseline}=controlOperationReview;
 const controls=new Map(controlContext.actions.map(a=>[a.edgeId,a]));
 const directRootSharing=reviewDirectRootSharing({shared:context.shared,recipientContext});
 if(directRootSharing.status!==expected)return empty('direct-root-sharing',[directRootSharing.reason]);
 const {sharing:supplyPathSharing,generation:generationJointBaseline,resource:generationResourceBaseline,...generationIntegratedBaseline}=combined;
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
  return p?{edgeId:id,status:'bound',kind:p.kind,owner:p.owner,proof:p.action,scope:'natal-model-only',compoundActionRef:{owner:compoundActionContext.version,nodeId:JSON.stringify(['action',id])},recipientContext:p.kind==='generate'?recipients.get(id):null,controlContext:p.kind==='control'?controls.get(id):null,controlResistanceRef:p.kind==='control'?{owner:controlResistanceBaseline.version,edgeId:id}:null,controlOperationRef:p.kind==='control'?{owner:controlOperationBaseline.version,edgeId:id}:null,controlReliefRef:p.kind==='control'?{owner:controlReliefBaseline.version,edgeId:id}:null,controlIntegratedRef:p.kind==='control'?{owner:controlIntegratedBaseline.version,edgeId:id}:null,mediationBridgeRef:p.kind==='control'?{owner:mediationBridgeBaseline.version,edgeId:id}:null,generationResourceRef:p.kind==='generate'?{owner:generationResourceBaseline.version,edgeId:id}:null,generationScenarioRef:p.kind==='generate'?{owner:generationJointBaseline.version,edgeId:id}:null,generationIntegratedRef:p.kind==='generate'?{owner:generationIntegratedBaseline.version,edgeId:id}:null,actualEffect:null}:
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
 return {version:'natal-action-proofs-v1',status:expected,context,reviews,compoundActionContext,compoundCycleReview,nativeInteractionDependencies:diagnostics.interactionDependencies,proofOwners:{generation,control},recipientContext,controlContext,controlResistanceBaseline,controlOperationBaseline,controlReliefBaseline,controlIntegratedBaseline,mediationBridgeBaseline,unifiedActionBaseline,directRootSharing,supplyPathSharing,generationResourceBaseline,generationJointBaseline,generationIntegratedBaseline,decisionAuthority:false};
}
