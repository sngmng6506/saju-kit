// H6-K: general, signed conditional formation hypotheses for day-master pairs.
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
export const GENERAL_FORMATION_VERSION='day-pair-general-formation-v1';
// Operational research clauses, NOT validated doctrinal necessary/sufficient conditions.
const specs=[
 ['season-root',['action-for','month-support','target-root'],'formation','for'],
 ['group-root',['action-for','matching-complete-group','target-root'],'formation','for'],
 ['external-projection-root',['action-for','external-rooted-target','target-root'],'formation','for'],
 ['action-obstruction',['action-against'],'formation','against'],
 ['retention-and-damage',['original-substantial-root','anchored-local-target-pressure'],'formation','against'],
 ['limited-support',['limited-target-context'],'formation','against'],
 ['retention-root',['original-substantial-root'],'completeness-caveat','for'],
 ['retention-support',['original-visible-support'],'completeness-caveat','for'],
 ['competition',['competing-partner'],'completeness-caveat','for'],
 ['target-pressure',['anchored-local-target-pressure'],'completeness-caveat','for'],
 ['generator-pressure',['anchored-local-generator-pressure'],'completeness-caveat','for']
];
const names=[...new Set(specs.flatMap(s=>s[1]))];
export function evaluateFormationContext({candidateId,completeHour,witnesses}){
 if(typeof completeHour!=='boolean'||typeof candidateId!=='string'||!witnesses||Object.keys(witnesses).some(k=>!names.includes(k)))throw Error('invalid formation context');
 const propositions=[...names.map(id=>({id,kind:id,level:'observation',subject:candidateId})),...['formation','completeness-caveat'].map(id=>({id,kind:id,level:'structural-hypothesis',subject:candidateId}))];
 const evidence=names.flatMap(id=>{
  const refs=witnesses[id]??[];
  if(!Array.isArray(refs)||refs.some(r=>!r.owner||!r.id||!r.field))throw Error('invalid witness '+id);
  return refs.length?[{id:'fact:'+id,propositionId:id,sign:'for',applicability:id==='limited-target-context'?'complete-only':'observed',refs}]:[];
 });
 const rules=specs.map(([id,premises,conclusion,sign])=>({id,policyId:GENERAL_FORMATION_VERSION,premises:premises.map(propositionId=>({propositionId,sign:'for'})),conclusion:{propositionId:conclusion,sign},applicability:'observed',refs:[{owner:'general-formation-research-clause',id,field:'premises'}]}));
 const proof=evaluateArguments({scope:completeHour?'complete':'partial',propositions,evidence,rules});
 const formationState=proof.judgments.find(j=>j.id==='formation').state;
 const caveatState=proof.judgments.find(j=>j.id==='completeness-caveat').state;
 // A negative structural argument does not prove impossibility. Only a
 // positive, unopposed research hypothesis yields a conditional reading.
 return {proof,formationState,completenessCaveatState:caveatState,
  conditionalFormation:completeHour&&formationState==='supported'?'formed':null,
  oppositionReview:formationState==='opposed'||formationState==='conflicting',
  trueFalse:null,transformation:null,selectionAuthority:false};
}
export const FORMATION_RESEARCH_CLAUSES=Object.freeze(specs.map(([id,premises,conclusion,sign])=>Object.freeze({id,premises:Object.freeze(premises.slice()),conclusion,sign})));
