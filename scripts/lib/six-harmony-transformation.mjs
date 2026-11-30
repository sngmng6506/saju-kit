// Branch six-harmony research. Source-specific support is distinct from generic context.
import {analyzeFormationEvidence} from '../../src/core/formation-evidence.js';
import {branchElement} from '../../src/core/elements.js';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
import {transformationInventory,targetContacts} from './transformation-inventory.mjs';
export const SIX_HARMONY_REVIEW_VERSION='six-harmony-transformation-research-v1';
const sources={
 XU:{section:'論十干合而不合',url:'https://dao.time.actor/ziping-zhenquan-pingzhu/juan-2'},
 DT_FALSE:{section:'假化',url:'https://taodial.com/zh-hant/learn/classics/di-tian-sui/read/049/'}
};
const clauses={
 'xu-zi-chou-earth-support':{source:'XU',scope:'zi-chou only',basis:'visible earth stems and generating fire observed together in the positive source example; operational element-level proxy, not sufficient transformation'},
 'xu-zi-chou-water-retention':{source:'XU',scope:'zi-chou only',basis:'visible Ren and Gui motivate opposition to earth conversion, not a universal prohibition'},
 'generic-projection-context':{source:'XU',scope:'known target',basis:'visible target, substantial target root and month support; research generalization of heavenly-stem assistance, not a validated rule'},
 'generic-original-projection':{source:null,scope:'known target',basis:'original non-target hidden stem projected exactly into a visible stem; unresolved retention review, no actual force'},
 'generic-controller-contact':{source:null,scope:'known target',basis:'visible controller is a contact, not effective target damage'},
 'generic-clash-contact':{source:null,scope:'any pair',basis:'overlapping clash is a disturbance candidate, not cancellation'},
 'generic-overlap-contact':{source:null,scope:'any pair',basis:'different or unspecified target overlap requires joint review; not a priority'},
 'generic-shared-target-contact':{source:null,scope:'any pair',basis:'same target overlap shares occurrences and is not independent evidence'}
};
export function reviewSixHarmonyTransformation(saju,{includeArgumentInput=false}={}){
 const inventory=transformationInventory(saju),e=analyzeFormationEvidence({saju});
 const candidates=e.formations.filter(f=>f.type==='branch.sixHarmony').map(f=>{
  const contacts=targetContacts(inventory,f.target),ziChou=f.members.includes('자')&&f.members.includes('축');
  const participants=f.positions.map(position=>({position,branch:inventory.pillars[position].branch,element:branchElement(inventory.pillars[position].branch),
   hidden:inventory.hidden.filter(h=>h.position===position)}));
  // Each original hidden occurrence remains distinct, even when the target equals the principal element.
  const residualReview=contacts===null?null:participants.flatMap(p=>p.hidden.filter(h=>h.element!==f.target).map(h=>({...h,
   exactProjections:inventory.visible.filter(v=>v.stem===h.stem).map(v=>v.position),
   sameElementProjections:inventory.visible.filter(v=>v.element===h.element&&v.stem!==h.stem).map(v=>v.position),
   outsideRoots:inventory.hidden.filter(r=>!f.positions.includes(r.position)&&r.element===h.element)})));
  const directClashes=e.clashes.filter(c=>c.positions.some(p=>f.positions.includes(p))).map(c=>({id:c.id,positions:c.positions,branches:c.branches,affectedPositions:c.positions.filter(p=>f.positions.includes(p))}));
  const overlaps=[...f.sameTargetOverlaps,...f.competingOverlaps];
  const observations={participants,targetContacts:contacts,originalHiddenReview:residualReview,monthRelation:f.monthRelation,seasonRelation:f.seasonRelation,monthSupports:f.flags.monthSupports,
   contiguous:f.flags.contiguous,directClashes,otherDisruptions:f.otherDisruptions,overlaps,
   visibleWaterStems:inventory.visible.filter(v=>v.element==='water')};
  const propositions=[],evidence=[],rules=[];
  const literal=(propositionId,sign='for')=>({propositionId,sign});
  const prop=(id,level)=>{propositions.push({id,kind:id,level,subject:f.id});return id;};
  const h=id=>prop(id,'structural-hypothesis');
  const fact=(id,condition,field)=>{
   prop(id,'observation');if(condition)evidence.push({id:'fact:'+id,...literal(id),applicability:'observed',refs:[{owner:'six-harmony-observation',id:f.id,field}]});return id;
  };
  const rule=(id,premises,conclusion,sign='for')=>rules.push({id,policyId:SIX_HARMONY_REVIEW_VERSION,premises:premises.map(p=>literal(p)),conclusion:literal(conclusion,sign),applicability:'observed',refs:[{owner:'six-harmony-source-clause',id,field:'basis'}]});
  const disturbance=h('disturbance-review'),joint=h('joint-formation-review');
  const clash=fact('clash-contact',directClashes.length>0,'directClashes');
  const competing=fact('competing-target',f.competingOverlaps.length>0,'overlaps');
  const shared=fact('shared-target',f.sameTargetOverlaps.length>0,'overlaps');
  rule('generic-clash-contact',[clash],disturbance);
  rule('generic-overlap-contact',[competing],joint);
  rule('generic-shared-target-contact',[shared],joint);
  if(contacts!==null){
   const context=h('transformation-context'),retention=h('original-retention-review'),damage=h('target-damage-review');
   const month=fact('month-support',f.flags.monthSupports,'monthSupports');
   const visible=fact('target-projection',contacts.projections.length>0,'targetContacts.projections');
   const roots=fact('target-root',contacts.substantialRoots.length>0,'targetContacts.substantialRoots');
   const original=fact('original-projection',residualReview.some(h=>h.exactProjections.length>0),'originalHiddenReview');
   const controller=fact('target-controller',contacts.controllers.length>0,'targetContacts.controllers');
   rule('generic-projection-context',[month,visible,roots],context);
   rule('generic-original-projection',[original],retention);
   rule('generic-controller-contact',[controller],damage);
   if(ziChou){
    const support=fact('visible-generating-fire',contacts.generators.length>0,'targetContacts.generators');
    const water=fact('both-water-stems',['임','계'].every(s=>observations.visibleWaterStems.some(v=>v.stem===s)),'visibleWaterStems');
    rule('xu-zi-chou-earth-support',[visible,support],context);
    rule('xu-zi-chou-water-retention',[water],context,'against');
   }
  }
  const argumentInput={scope:e.completeHour?'complete':'partial',propositions,evidence,rules};
  const proof=evaluateArguments(argumentInput);
  return {id:f.id,positions:f.positions,members:f.members,target:f.target,targetStatus:f.target===null?'unspecified':'conventional-association',observations,evidence,proof,...(includeArgumentInput?{argumentInput}:{}),
   judgments:Object.fromEntries(proof.judgments.filter(j=>j.level==='structural-hypothesis').map(j=>[j.id,j])),
   transformation:null,combinationAction:null,originalElementRetention:null,effectiveView:null,selectionAuthority:false};
 });
 return {version:SIX_HARMONY_REVIEW_VERSION,status:e.completeHour?'diagnostic':'partial',completeHour:e.completeHour,candidates,sourceRegistry:JSON.parse(JSON.stringify(sources)),sourceClauses:JSON.parse(JSON.stringify(clauses)),selectionAuthority:false,effectiveView:null};
}
