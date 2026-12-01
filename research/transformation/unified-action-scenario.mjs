import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {integratedGenerationPremiseIds,reviewIntegratedGenerationScenario} from './generation-integrated-scenario.mjs';
import {integratedControlPremiseIds,reviewIntegratedControlScenario} from './control-integrated-scenario.mjs';
import {composeMediationBridge} from './mediation-bridge.mjs';
import {reviewInterventionDependencies} from './intervention-dependencies.mjs';

const valid=x=>typeof x==='string'&&x.trim().length>0;
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&valid(x[k]))&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;

// Shared scope, separate predicates. Generation leg operation is NOT
// equivalent to root-seeded reachability or recipient readiness.
export function reviewUnifiedActionScenario({recipientContext,replenishment,controlContext,control,interpositionPolicy,shared,sourceId,premises=[]}={}){
 const base={version:'unified-action-scenario-v1',decisionAuthority:false,actualSupply:null,actualControl:null,actualRelief:null,actualBenefit:null,allocation:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,actions:[]});
 const complete=shared?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||shared.status!==expected||shared.decisionAuthority!==false||recipientContext?.completeHour!==complete||controlContext?.completeHour!==complete)return bad('scope');
 const actors=index(shared.occurrences,'occurrenceId'),edges=index(shared.actions,'edgeId'),generationRows=index(recipientContext.actions,'edgeId'),controlRows=index(controlContext.actions,'edgeId');
 if(!actors||!edges||!generationRows||!controlRows)return bad('inventory');
 for(const [rows,kind,targetField] of [[generationRows,'generate','recipientElement'],[controlRows,'control','targetElement']]){
  const visible=[...edges.values()].filter(e=>e.kind===kind&&actors.get(e.from)?.layer==='visible'&&actors.get(e.to)?.layer==='visible');
  if(visible.length!==rows.size||visible.some(e=>!rows.has(e.edgeId)))return bad('edge-coverage');
  for(const [id,r] of rows){
   const e=edges.get(id),a=actors.get(r.from),b=actors.get(r.to);
   if(!e||e.kind!==kind||e.from!==r.from||e.to!==r.to||a?.layer!=='visible'||b?.layer!=='visible'||a.element!==r.sourceElement||b.element!==r[targetField]||e.effective!==null)return bad('edge-binding');
  }
 }
 const gi=integratedGenerationPremiseIds({recipientContext,replenishment}),ci=integratedControlPremiseIds({controlContext,control,interpositionPolicy,shared});
 if(!gi||!ci||gi.some(id=>ci.includes(id)))return bad('premise-inventory');
 const bound=bindConditionalPremises({sourceId,premises,allowedIds:new Set([...gi,...ci])});
 if(bound.status!=='bound')return bad(bound.reason);
 const provided=bound.providedIds.map(bound.read);
 const generation=reviewIntegratedGenerationScenario({recipientContext,replenishment,sourceId,premises:provided.filter(p=>gi.includes(p.id))});
 if(generation.status!==expected)return bad(generation.reason??'generation');
 const controls=reviewIntegratedControlScenario({controlContext,control,interpositionPolicy,shared,sourceId,premises:provided.filter(p=>ci.includes(p.id))});
 if(controls.status!==expected)return bad(controls.reason??'control');
 const bridge=composeMediationBridge({generation,controls,sourceId,completeHour:complete});
 if(bridge.status!==expected)return bad(bridge.reason??'mediation');
 const dependencies=reviewInterventionDependencies({generation,controls,bridge,sourceId,completeHour:complete});
 if(dependencies.status!==expected)return bad(dependencies.reason??'intervention-dependencies');
 return {...base,status:expected,completeHour:complete,sourceId,providedPremiseIds:bound.providedIds,generation,controls,bridge,dependencies};
}
