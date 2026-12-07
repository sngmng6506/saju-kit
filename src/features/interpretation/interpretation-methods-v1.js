import {SajuError} from '../../core/error.js';
import {stemInfo} from '../../core/elements.js';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from './chart-knowledge-v12.js';
import {projectInterpretationUnits} from './interpretation-units-v1.js';
import {projectInterpretationConflict} from './interpretation-conflict-v1.js';
export const INTERPRETATION_METHODS_VERSION='interpretation-methods-v1-preview';
const elements=['wood','fire','earth','metal','water'];
const copy=structuredClone;
export function analyzeInterpretationMethods(input){
 if(!input||input.policy!==INTERPRETATION_METHODS_VERSION||input.target!==undefined)throw new SajuError('interpretation-methods-input','원국 방법론 종합 정책을 확인해 주세요.');
 const b=buildChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureMethods:true});
 return projectInterpretationMethods(projectInterpretationConflict(projectInterpretationUnits(b.knowledge)),b.methodEvidence);
}
// Internal evidence must be from the same request. Existing selection is an
// ordinary engineering convention; the independent five-method gate stays shut.
export function projectInterpretationMethods(u,s){
 const base={...u,version:INTERPRETATION_METHODS_VERSION,limitations:[...u.limitations,'method-context-not-vote','outside-method-candidates-not-adverse','climate-exact-stem-not-element-substitution','review-dependency-not-universal-precedence','special-ordinary-scopes-separated']};
 const v=s?.selectionReview?.conditionalInterpretation;
 if(u.status==='restricted'||!v?.methods||v.selectionAuthority!==false||s.selectionReview.selectionAuthority!==false)return {...base,methodReview:null};
 const scope=u.status==='special'?'ordinary-alternative-only':'ordinary-context';
 const m=v.methods;
 const nativePreference=copy(u.judgment.useful??null);
 const scenarios=v.scenarios.map(q=>{
  const local=u.routes.filter(r=>r.candidateId===q.candidateId);
  const selectedCandidate=u.units.some(x=>x.candidateId===q.candidateId);
  const rows=q.elements.map(e=>({
   ...copy(e),
   patternSupportRouteIds:local.filter(r=>['support','rescue'].includes(r.kind)&&['supported','unresolved'].includes(r.state)&&['helper','controller','wealth'].some(k=>r.participants?.[k]?.element===e.element)).map(r=>r.id),
   patternAdverseRouteIds:local.filter(r=>r.kind==='damage'&&r.state!=='opposed'&&r.participants?.obstacle?.element===e.element).map(r=>r.id),
   nativePreferenceMatch:scope==='ordinary-context'&&nativePreference?.element===e.element,
   reviewRequired:e.contexts.length>0&&local.some(r=>r.kind==='damage'&&r.state!=='opposed'&&r.participants?.obstacle?.element===e.element)&&e.contexts.some(c=>c.method!=='pattern'),
   actualInterference:null
  }));
  const contacts=q.possibleSupplyContacts.map(c=>{
   const matches=local.filter(r=>r.ruleId===c.ruleId&&r.witnessId===c.witnessId);
   return {...copy(c),routeIds:matches.map(r=>r.id),bindingStatus:matches.length===1?'linked':matches.length?'multiple-contexts':'not-in-selected-view'};
  });
  return {...copy(q),elements:rows,selectedCandidate,possibleSupplyContacts:contacts};
 });
 // Chart-wide inventory is not a synthetic scenario when no family is selected.
 const inventory=elements.map(element=>({element,balanceBranches:m.balance.branches.filter(b=>b.candidateElements.includes(element)).map(b=>b.assumedDirection),climateBaseline:m.climate.baselineGroups.filter(g=>g.stems.some(st=>stemInfo(st).element===element)).map(g=>({id:g.id,stems:g.stems.filter(st=>stemInfo(st).element===element)})),climateAlternatives:m.climate.alternatives.filter(g=>g.stems.some(st=>stemInfo(st).element===element)).map(g=>({id:g.id,when:g.when,stems:g.stems.filter(st=>stemInfo(st).element===element),conditionResolved:g.conditionResolved})),mediationPairs:copy(m.mediation.pairs.filter(p=>p.via===element)),remedyMotifs:copy(m.remedy.motifs.filter(p=>p.remedyElement===element)),effective:null}));
 return {...base,methodReview:{scope,methods:copy(m),strengthComparison:copy(v.strengthComparison),inventory,scenarios,priorityClauses:copy(s.priorityReview.clauses),nativePreference,selectionGate:{status:s.selectionReview.status,release:copy(s.selectionReview.release),blockers:copy(s.selectionReview.blockers),selectedMethod:null,selectedElement:null},methodOrder:null,actualImpact:null}};
}
