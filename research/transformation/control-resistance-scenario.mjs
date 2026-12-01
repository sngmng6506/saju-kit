import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {sourceEffectClauses,evaluateSourceClauseScenario} from '../../src/features/pattern/outcome-source-effect-policy.js';

const key=(...xs)=>JSON.stringify(xs);
const elements=['wood','fire','earth','metal','water'];
const predicates=['resistant','weak'];
const valid=x=>typeof x==='string'&&x.trim().length>0;
export const controlPremiseIds=()=>elements.flatMap(e=>predicates.map(p=>key('element',e,p)));

// A target predicate has one identity per scenario, not one per controller.
// Weakness and resistance are distinct assumptions, not logical complements.
// Clause applicability never establishes actual injury or reverse operation.
export function reviewControlResistance({controlContext,sourceId,premises=[]}={}){
 const base={version:'control-resistance-v1',decisionAuthority:false,actualControl:null,actualTargetInjury:null,actualSourceInjury:null,actualReverseOperation:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,actions:[]});
 const complete=controlContext?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||controlContext.status!==expected||controlContext.decisionAuthority!==false||controlContext.actualControl!==null||!Array.isArray(controlContext.actions))return bad('context-scope');
 const edges=controlContext.actions;
 if(Array.from(edges).some(e=>!e||!valid(e.from)||!valid(e.to)||e.from===e.to||e.edgeId!==e.from+'>'+e.to||e.completeHour!==complete||e.selectionAuthority!==false||e.effective!==null||e.actualControlState!=='unresolved'||e.actualReliefState!=='unresolved')||new Set(edges.map(e=>e.edgeId)).size!==edges.length)return bad('edge-inventory');
 const bound=bindConditionalPremises({sourceId,premises,allowedIds:new Set(controlPremiseIds())});
 if(bound.status!=='bound')return bad(bound.reason);
 const actors=new Map(),actions=[];
 for(const e of edges){
  for(const [id,element] of [[e.from,e.sourceElement],[e.to,e.targetElement]]){
   if(!elements.includes(element)||actors.has(id)&&actors.get(id)!==element)return bad('actor-element-binding');
   actors.set(id,element);
  }
  const defs=sourceEffectClauses().filter(c=>c.kind==='control'&&c.fromElement===e.sourceElement&&c.toElement===e.targetElement);
  if(defs.length!==2||new Set(defs.map(c=>c.predicate)).size!==2||defs.some(c=>c.role!=='target'||!predicates.includes(c.predicate)))return bad('clause-inventory');
  const clauses=[];
  for(const c of defs){
   const assumption=bound.read(key('element',e.targetElement,c.predicate));
   const r=evaluateSourceClauseScenario(c.id,{scope:complete?'complete':'partial',relationState:'supported',predicateState:assumption.state});
   if(r.status!==expected||r.actualEffectState!=='unresolved'||r.effectConfirmed!==null||r.selectionAuthority!==false)return bad('clause-evaluation');
   clauses.push({clauseId:c.id,predicate:c.predicate,subjectElement:e.targetElement,assumption,applicability:r.applicability,conditionalConsequence:r.conditionalConsequence,consequenceState:r.consequenceState,proof:r.applicabilityProof,actualEffect:null});
  }
  const resistance=clauses.find(c=>c.predicate==='resistant'),weakness=clauses.find(c=>c.predicate==='weak');
  const positive=s=>s==='supported'||s==='conflicting';
  actions.push({edgeId:e.edgeId,clauses,resistanceState:resistance.applicability,weaknessState:weakness.applicability,
   sourceAdverseCondition:positive(resistance.applicability),targetInjuryCondition:positive(weakness.applicability),
   concurrentConditions:positive(resistance.applicability)&&positive(weakness.applicability),
   actualControl:null,actualTargetInjury:null,actualSourceInjury:null,actualReverseOperation:null,decisionAuthority:false});
 }
 return {...base,status:expected,completeHour:complete,sourceId,providedPremiseIds:bound.providedIds,actions,limitations:['caller-assumptions-only','resistance-not-relative-dominance','weakness-not-negation-of-resistance','source-adverse-condition-not-reverse-operation','no-actual-injury']};
}
