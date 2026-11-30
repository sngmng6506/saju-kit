// Source-scoped research adapter; no authority over runtime interpretation.
import {observeStemPairs} from './transformation-source-audit.mjs';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
import {stemInfo,elementRelation} from '../../src/core/elements.js';
export const STEM_ACTION_VERSION='stem-combination-action-research-v1';
const order=['year','month','day','hour'];
const idx=p=>order.indexOf(p);
const generate=(a,b)=>{const r=elementRelation(a,b);return r.type==='generate'&&r.direction==='left-to-right';};
const clauses=Object.freeze({
 'adjacent-contact':{source:'ZP/XU',basis:'adjacent pair as an ordinary action hypothesis; operational projection, not sufficient effect'},
 'remote-reduction':{source:'ZP/XU',basis:'distance can reduce action'},
 'remote-month-support':{source:'XU',basis:'remote pair may remain relevant with month support; direct month element proxy'},
 'intervening-control':{source:'ZP',basis:'intervening control can obstruct action'},
 'intervening-mediation':{source:'XU',basis:'intervening generating path can replace direct combination reading'},
 'flanking-competition':{source:'XU',basis:'two partners flanking one stem can challenge exclusive action'},
 'separated-competition':{source:'ZP/XU',basis:'a separated partner need not defeat a closer pair'},
 'own-day-retention':{source:'ZP/XU',basis:'own-day combination does not itself establish removal'}
});
export function reviewStemCombinationAction(saju){
 const pairs=observeStemPairs(saju),complete=saju.pillars.hour!==null;
 const candidates=pairs.map(pair=>{
  const [a,b]=pair.positions,span=idx(b)-idx(a);
  const elements=pair.positions.map(p=>stemInfo(saju.pillars[p].stem).element);
  const interveningControls=pair.intervening.flatMap(x=>x.relations.filter(r=>r.relation.type==='control'&&r.relation.direction==='left-to-right').map(r=>({from:x.position,to:r.position})));
  const mediation=pair.intervening.filter(x=>elements.some((e,i)=>generate(e,x.element)&&generate(x.element,elements[1-i]))).map(x=>x.position);
  const competitors=pair.competingPairs.map(c=>{
   const shared=c.sharedPositions[0],own=pair.positions.find(p=>p!==shared),other=c.positions.find(p=>p!==shared);
   const ownDistance=Math.abs(idx(own)-idx(shared)),otherDistance=Math.abs(idx(other)-idx(shared));
   return {...c,shared,own,other,ownDistance,otherDistance,
    flankingAdjacent:ownDistance===1&&otherDistance===1&&(idx(own)-idx(shared))*(idx(other)-idx(shared))<0,
    separatedAlternative:ownDistance===1&&otherDistance>1,
    sameSide:(idx(own)-idx(shared))*(idx(other)-idx(shared))>0};
  });
  const props=[],evidence=[],rules=[];
  const prop=(id,level)=>{props.push({id,kind:id,level,subject:pair.id});return id;};
  const hypothesis=id=>prop(id,'structural-hypothesis');
  const observed=(id,value,field)=>{
   prop(id,'observation');
   if(value)evidence.push({id:'fact:'+id,propositionId:id,sign:'for',applicability:'observed',refs:[{owner:'stem-pair',id:pair.id,field}]});
   return id;
  };
  const action=hypothesis('action-relevance'),exclusive=hypothesis('exclusive-action'),retention=hypothesis('removal-not-established');
  const adjacent=observed('adjacent',span===1,'positions');
  const distant=observed('remote',span>1,'positions');
  const month=observed('month-target-same',pair.monthRelation?.type==='same','monthRelation');
  const control=observed('intervening-control',interveningControls.length>0,'interveningControls');
  const med=observed('intervening-mediation',mediation.length>0,'mediation');
  const flank=observed('flanking-adjacent',competitors.some(c=>c.flankingAdjacent),'competitors');
  const separate=observed('separated-alternative',competitors.length>0&&competitors.every(c=>c.separatedAlternative),'competitors');
  const day=observed('own-day',pair.positions.includes('day'),'positions');
  const literal=(propositionId,sign='for')=>({propositionId,sign});
  const rule=(id,inputs,conclusion,sign='for',applicability='observed')=>rules.push({id,policyId:STEM_ACTION_VERSION,premises:inputs.map(p=>literal(p)),conclusion:literal(conclusion,sign),applicability,refs:[{owner:'source-clause',id,field:'basis'}]});
  rule('adjacent-contact',[adjacent],action);
  // Opposition denotes a reason against direct action, not confirmed absence.
  rule('remote-reduction',[distant],action,'against');
  rule('remote-month-support',[distant,month],action);
  rule('intervening-control',[control],action,'against');
  rule('intervening-mediation',[med],action,'against');
  rule('flanking-competition',[flank],exclusive,'against');
  rule('separated-competition',[separate],exclusive,'for','complete-only');
  rule('own-day-retention',[day],retention);
  const proof=evaluateArguments({scope:complete?'complete':'partial',propositions:props,evidence,rules});
  const judgments=Object.fromEntries(proof.judgments.filter(j=>j.level==='structural-hypothesis').map(j=>[j.id,j]));
  return {id:pair.id,positions:pair.positions,target:pair.target,observations:{span,intervening:pair.intervening,interveningControls,mediation,competitors,monthRelation:pair.monthRelation,participantRoots:pair.participantRoots,targetRoots:pair.targetRoots,targetVisible:pair.targetVisible},
   evidence,proof,judgments,combinationAction:null,transformation:null,originalElementRetention:null,selectionAuthority:false};
 });
 return {version:STEM_ACTION_VERSION,status:complete?'diagnostic':'partial',completeHour:complete,candidates,sourceClauses:structuredClone(clauses),selectionAuthority:false,effectiveView:null};
}
