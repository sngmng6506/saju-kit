// Research-only, occurrence-scoped transformation hypotheses. No effective conversion.
import {reviewStemCombinationAction} from './stem-combination-action.mjs';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
import {getHiddenStems} from '../../src/core/hidden-stems.js';
import {stemInfo,elementRelation} from '../../src/core/elements.js';
export const STEM_TRANSFORMATION_VERSION='stem-transformation-research-v1';
const order=['year','month','day','hour'];
const rel=(a,b)=>elementRelation(a,b);
const is=(r,t)=>r?.type===t&&r.direction==='left-to-right';
const supports=r=>r?.type==='same'||is(r,'generate');
const sources={
 DT:{section:'化象',url:'https://taodial.com/zh-hant/learn/classics/di-tian-sui/read/047/'},
 DT_FALSE:{section:'假化',url:'https://taodial.com/zh-hant/learn/classics/di-tian-sui/read/049/'},
 XU:{section:'論十干配合性情 / 論十干合而不合',url:'https://dao.time.actor/ziping-zhenquan-pingzhu/juan-2'}
};
const clauses={
 'day-target-context':{source:'DT',basis:'month support and rooted target provide a structural transformation hypothesis, not sufficient force'},
 'day-target-retention':{source:'DT_FALSE',basis:'target support and surviving day-element root motivate false-transformation review'},
 'day-resource-contact':{source:'DT_FALSE',basis:'peer or resource support of original day element motivates false-transformation review'},
 'day-target-weak-context':{source:'DT_FALSE',basis:'no observed rooted target and no month support on a complete chart motivates insufficiency review, not actual weakness'},
 'day-damage-contact':{source:'DT_FALSE',basis:'a controlling element can injure transformation quality without denying formation'},
 'day-competition-review':{source:'XU',basis:'flanking alternatives motivate nontransformation review, not automatic failure'},
 'non-day-local-context':{source:'XU',basis:'adjacent pair with direct month target and local substantial target roots motivates transformation review'},
 'non-day-interference':{source:'XU',basis:'intervening control or mediation motivates direct transformation obstruction review'}
};
export function reviewStemTransformation(saju){
 const action=reviewStemCombinationAction(saju),complete=action.completeHour;
 const positions=order.filter(p=>saju.pillars[p]!==null);
 const visible=positions.map(position=>({position,stem:saju.pillars[position].stem,...stemInfo(saju.pillars[position].stem)}));
 const hidden=positions.flatMap(position=>getHiddenStems(saju.pillars[position].branch).map(h=>({position,branch:saju.pillars[position].branch,...h})));
 const candidates=action.candidates.map(pair=>{
  const dayPair=pair.positions.includes('day'),day=visible.find(v=>v.position==='day'),target=pair.target;
  const targetRoots=hidden.filter(h=>h.element===target),substantialTargetRoots=targetRoots.filter(h=>h.role!=='residual');
  const originalRoots=pair.positions.map(position=>{
   const v=visible.find(x=>x.position===position);
   return {position,stem:v.stem,element:v.element,sameAsTarget:v.element===target,
    matches:hidden.filter(h=>h.element===v.element).map(h=>({...h,match:h.stem===v.stem?'exact-stem':'same-element'}))};
  });
  const dayRoots=dayPair&&day.element!==target?originalRoots.find(x=>x.position==='day').matches:[];
  const dayPeers=dayPair&&day.element!==target?visible.filter(v=>!pair.positions.includes(v.position)&&supports(rel(v.element,day.element))):[];
  const controllers=visible.filter(v=>!pair.positions.includes(v.position)&&is(rel(v.element,target),'control')).map(v=>({...v,roots:hidden.filter(h=>h.element===v.element)}));
  const targetVisible=visible.filter(v=>v.element===target).map(v=>({...v,participating:pair.positions.includes(v.position),roots:targetRoots.filter(h=>h.stem===v.stem)}));
  const localTargetRoots=substantialTargetRoots.filter(h=>pair.positions.includes(h.position));
  const monthSupports=supports(pair.observations.monthRelation), directMonth=pair.observations.monthRelation?.type==='same';
  const observations={targetRoots,substantialTargetRoots,localTargetRoots,targetVisible,originalRoots,dayRoots,dayPeers,controllers,monthRelation:pair.observations.monthRelation,monthSupports,dayPair,dayElementSameAsTarget:dayPair&&day.element===target,action:pair.judgments,competition:pair.observations.competitors,interveningControls:pair.observations.interveningControls,mediation:pair.observations.mediation};
  const propositions=[],evidence=[],rules=[];
  const literal=(propositionId,sign='for')=>({propositionId,sign});
  const prop=(id,level)=>{propositions.push({id,kind:id,level,subject:pair.id});return id;};
  const fact=(id,value,field,scope='observed')=>{
   prop(id,'observation');
   if(value)evidence.push({id:'fact:'+id,...literal(id),applicability:scope,refs:[{owner:'transformation-observation',id:pair.id,field}]});
   return id;
  };
  const rule=(id,premises,conclusion,sign='for',applicability='observed')=>rules.push({id,policyId:STEM_TRANSFORMATION_VERSION,premises:premises.map(x=>literal(x)),conclusion:literal(conclusion,sign),applicability,refs:[{owner:'transformation-source-clause',id,field:'basis'}]});
  const h=id=>prop(id,'structural-hypothesis');
  const trans=h('transformation-context'),damage=h('target-damage-review');
  const month=fact('month-support',monthSupports,'monthRelation');
  const rooted=fact('target-root',substantialTargetRoots.length>0,'substantialTargetRoots');
  const controller=fact('target-controller',controllers.length>0,'controllers');
  // Damage is a separate review axis; no logical implication of nontransformation.
  if(dayPair){
   const trueH=h('true-transformation-context'),falseH=h('false-transformation-context'),nonH=h('nontransformation-review');
   const roots=fact('original-day-root',dayRoots.length>0,'dayRoots');
   const peer=fact('original-day-support',dayPeers.length>0,'dayPeers');
   const lacking=fact('limited-target-context',!monthSupports&&!substantialTargetRoots.length,'substantialTargetRoots','complete-only');
   const flank=fact('flanking-competition',pair.observations.competitors.some(c=>c.flankingAdjacent),'competition');
   rule('day-target-context',[month,rooted],trans);
   // True context is not negation of false context. Do not infer no roots from absence.
   rules.push({...rules.at(-1),id:'day-target-context:true',conclusion:literal(trueH)});
   rule('day-target-retention',[month,rooted,roots],falseH);
   rule('day-resource-contact',[month,rooted,peer],falseH);
   rule('day-target-weak-context',[lacking],falseH,'for','complete-only');
   rule('day-damage-contact',[controller],damage);
   rule('day-competition-review',[flank],nonH);
  }else{
   const adjacent=fact('adjacent',pair.observations.span===1,'action');
   const direct=fact('direct-month-target',directMonth,'monthRelation');
   const local=fact('local-target-root',localTargetRoots.length>0,'localTargetRoots');
   const interference=fact('intervening-obstruction',pair.observations.interveningControls.length>0||pair.observations.mediation.length>0,'interveningControls');
   rule('non-day-local-context',[adjacent,direct,local],trans);
   rule('non-day-interference',[interference],trans,'against');
  }
  const proof=evaluateArguments({scope:complete?'complete':'partial',propositions,evidence,rules});
  return {id:pair.id,positions:pair.positions,target,scope:dayPair?'day-master':'non-day-pair',observations,evidence,proof,
   judgments:Object.fromEntries(proof.judgments.filter(j=>j.level==='structural-hypothesis').map(j=>[j.id,j])),
   transformation:null,originalElementRetention:null,effectiveView:null,selectionAuthority:false};
 });
 return {version:STEM_TRANSFORMATION_VERSION,status:complete?'diagnostic':'partial',completeHour:complete,candidates,sourceRegistry:JSON.parse(JSON.stringify(sources)),sourceClauses:JSON.parse(JSON.stringify(clauses)),selectionAuthority:false,effectiveView:null};
}
