import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {signedAll,signedStates} from './signed-logic.mjs';
import {hypotheticalResidualPremiseIds,evaluateHypotheticalResiduals} from './hypothetical-residual-policy.mjs';

const key=(...xs)=>JSON.stringify(xs);
const valid=x=>typeof x==='string'&&x.trim().length>0;
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&valid(x[k]))&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
const equalIds=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));
const fields=['target-sustained','participant-disposition-compatible','joint-relief-compatible','unmodeled-threats-cleared'];

// An explicitly counterfactual research screen, not a universal maintenance
// theorem. No inference from assumed formation to actual formation.
export function reviewMaintenanceScenarios({competition,stages,sourceId,premises=[]}={}){
 const base={version:'maintenance-scenarios-v1',decisionAuthority:false,evidenceForFormation:false,actualTransformation:null,actualMaintenance:null,coverageComplete:false};
 const bad=reason=>({...base,status:'invalid-evidence',reason,reviews:[]});
 const complete=competition?.coverage?.visibleStemPairsComplete,expected=complete?'diagnostic':'partial';
 const candidates=index(competition?.candidates,'id'),ledger=stages?.compoundObligations,delta=stages?.hypotheticalRelations,residual=stages?.hypotheticalResiduals,context=residual?.context,threats=context?.base,target=threats?.base;
 if(typeof complete!=='boolean'||competition.decisionAuthority!==false||!candidates||[ledger,delta,residual,context,threats,target].some(x=>x?.status!==expected||x.decisionAuthority!==false)||ledger.actualTransformation!==null||residual.evidenceForFormation!==false)return bad('scope');
 const maps=[ledger,delta,residual,context,threats,target].map(x=>index(x.reviews,'candidateId'));
 if(maps.some(m=>!m||!equalIds([...m.keys()],[...candidates.keys()])||[...m.values()].some(x=>x.decisionAuthority!==false)))return bad('candidate-inventory');
 const residualIds=hypotheticalResidualPremiseIds(context);
 if(!residualIds)return bad('residual-inventory');
 const prepared=[],allowed=new Set(residualIds);
 for(const [id,c] of candidates){
  const [l,d,r,rc,t,h]=maps.map(m=>m.get(id)),assumptionId=key('assume-transformation',id),targetId=key('hypothetical-target',id);
  if(l.target!==c.target||l.actualTransformation!==null||l.formationStatus!=='unresolved'||l.counterfactual?.evidenceForFormation!==false||l.counterfactual.assumptionId!==assumptionId||d.assumptionId!==assumptionId||d.evidenceForFormation!==false||d.actualTransformation!==null||r.assumptionId!==assumptionId||rc.assumptionId!==assumptionId||t.assumptionId!==assumptionId||h.assumption?.id!==assumptionId||h.assumption.state!=='unresolved'||h.assumption.scope!=='counterfactual-only'||h.target?.id!==targetId||h.target.element!==c.target||h.evidenceForFormation!==false||h.actualTransformation!==null||rc.targetId!==targetId||t.targetId!==targetId||[r,rc,t].some(x=>x.maintenanceStatus!=='unresolved'||x.coverageComplete!==false))return bad('candidate-binding');
  const ts=index(t.threats,'id'),rs=index(rc.rescues,'id'),prior=index(r.residuals,'threatId');
  if(!ts||!rs||!prior||!equalIds([...ts.keys()],[...prior.keys()])||[...prior.values()].some(x=>x.actualResidual!==null||x.coverageComplete!==false)||!Array.isArray(rc.sharedResources))return bad('threat-inventory');
  const groups=new Map();
  for(const rescue of rs.values()){
   if(!Array.isArray(rescue.resources)||Array.from(rescue.resources).some(x=>!valid(x))||new Set(rescue.resources).size!==rescue.resources.length)return bad('resource-inventory');
   for(const slot of rescue.resources){if(!groups.has(slot))groups.set(slot,[]);groups.get(slot).push(rescue.id);}
  }
  const sharing=index(rc.sharedResources,'slot');
  if(!sharing||!equalIds([...sharing.keys()],[...groups].filter(([,ids])=>ids.length>1).map(([slot])=>slot))||[...sharing.values()].some(s=>s.allocation!==null||!Array.isArray(s.rescueIds)||!equalIds(s.rescueIds,groups.get(s.slot))))return bad('resource-binding');
  const ids=[assumptionId,...fields.map(f=>key(assumptionId,f))];
  if(ids.some(x=>allowed.has(x)))return bad('premise-collision');
  ids.forEach(x=>allowed.add(x));prepared.push({id,c,assumptionId,ids,ts,rs,sharing});
 }
 const bound=bindConditionalPremises({sourceId,premises,allowedIds:allowed});
 if(bound.status!=='bound')return bad(bound.reason);
 const residualSet=new Set(residualIds),evaluated=evaluateHypotheticalResiduals({context,sourceId,premises:bound.providedIds.filter(id=>residualSet.has(id)).map(bound.read)});
 if(evaluated.status!==expected||evaluated.evidenceForFormation!==false||evaluated.decisionAuthority!==false)return bad(evaluated.reason??'residual-evaluation');
 const result=index(evaluated.reviews,'candidateId');
 if(!result||!equalIds([...result.keys()],[...candidates.keys()]))return bad('result-coverage');
 const reviews=[];
 for(const p of prepared){
  const row=result.get(p.id),rs=index(row.residuals,'threatId');
  if(!rs||!equalIds([...rs.keys()],[...p.ts.keys()]))return bad('residual-coverage');
  const assumption=bound.read(p.assumptionId),gates=p.ids.slice(1).map((id,i)=>({kind:fields[i],premise:bound.read(id)}));
  const active=new Set(),threatReviews=[];
  for(const [id,r] of rs){
   const t=p.ts.get(id);
   if(r.actualResidual!==null||r.coverageComplete!==false||!signedStates.includes(r.conditionalResidualState)||typeof r.conflictObserved!=='boolean'||!Array.isArray(r.alternatives)||!equalIds(r.alternatives.map(a=>a.rescueId),[...p.rs.values()].filter(x=>x.threatId===id).map(x=>x.id)))return bad('residual-binding');
   const supported=r.alternatives.filter(a=>a.reliefStatus==='supported').map(a=>a.rescueId);
   supported.forEach(id=>active.add(id));
   const clear=complete&&r.conditionalResidualState==='opposed'&&!r.conflictObserved;
   threatReviews.push({threatId:id,kind:t.kind,injuryState:complete?r.injury.state:'unresolved',conditionalResidualState:r.conditionalResidualState,conflictObserved:complete&&r.conflictObserved,individualClearanceState:clear?'supported':'unresolved',supportedRescueIds:complete?supported:[],actualResidual:null});
  }
  const sharedReliefRefs=[...p.sharing.values()].map(s=>({slot:s.slot,rescueIds:[...s.rescueIds],supportedRescueIds:complete?s.rescueIds.filter(id=>active.has(id)):[],allocation:null,jointSufficiencyState:'unresolved'}));
  // No vacuous clearance of an empty inventory. Even individually clear
  // threats do not establish shared capacity or clearance of unknown threats.
  const individualClearanceState=complete?signedAll(threatReviews.map(t=>t.individualClearanceState)):'unresolved';
  const knownThreatScreen=threatReviews.length?individualClearanceState:'unresolved';
  const conditionalMaintenanceState=complete?signedAll([assumption.state,...gates.map(g=>g.premise.state),knownThreatScreen]):'unresolved';
  reviews.push({candidateId:p.id,target:p.c.target,assumption,assumptionState:complete?assumption.state:'unresolved',gates,threatReviews,sharedReliefRefs,individualClearanceState,conditionalMaintenanceState,formationStatus:'unresolved',maintenanceStatus:'unresolved',actualTransformation:null,actualMaintenance:null,coverageComplete:false,evidenceForFormation:false,decisionAuthority:false});
 }
 return {...base,status:expected,completeHour:complete,sourceId,providedPremiseIds:bound.providedIds,reviews,residualEvaluation:evaluated,limitations:['counterfactual-only','research-gates-not-universal-necessity','individual-clearance-not-joint-sufficiency','unknown-threat-clearance-explicit-assumption','empty-inventory-not-proof','no-actual-maintenance','no-formation-evidence']};
}
