// V57-2: evaluate explicit observation predicates, not the efficacy
// of their classical parent conditions. Unknown and absence are distinct.
import {elementRelation} from '../../core/elements.js';
const unique=xs=>[...new Set(xs)], key=JSON.stringify;
const disruptions=new Set(['branch.clash','branch.harm','branch.break','branch.punishmentCandidate','branch.mutualPunishment','branch.selfPunishment']);
const supportedRules={
 'resource-rooted':new Set(['hurting-resource']),
 'month-disruption-absence':new Set(['officer-wealth','officer-resource']),
 'killing-uncontrolled':new Set(['wealth-killing','killing-wealth','peer-wealth-killing'])
};
const rootedBasis=new Set(['direct-root-observed','rooted-generation-observed']);
const exists=(xs,complete)=>xs.length?true:complete?false:null;
const absent=(xs,complete)=>xs.length?false:complete?true:null;
function result(condition,ruleId,actorId,predicate,truth,refs,extra={}){
 return {condition,ruleId,actorId,predicate,truth,refs,...extra,classicalConditionState:'unresolved',actualEffect:null};
}
export function observeClassicalCondition(condition,ruleId,roles,scope){
 if(!supportedRules[condition]?.has(ruleId))return null;
 const {complete,profiles,rootRows,contacts}=scope;
 if(condition==='month-disruption-absence'){
 const refs=contacts.filter(c=>c.slots.includes('month')&&disruptions.has(c.type)).map(c=>c.id);
 return result(condition,ruleId,null,'no-covered-month-disruption-contact',absent(refs,complete),refs);
 }
 const actorId=condition==='resource-rooted'?roles.helper:ruleId==='killing-wealth'?roles.target:roles.obstacle;
 if(!actorId)throw Error('condition actor missing');
 const p=profiles.find(x=>x.actorId===actorId),row=rootRows.find(x=>x.actorId===actorId);
 // Native hidden anchors do not become visible capacity profiles. A
 // projection is evaluated as its own role assignment, never substituted.
 if(!p||!row)return result(condition,ruleId,actorId,condition==='resource-rooted'?'substantial-root-observed':'no-covered-visible-control-or-combination-contact',null,[],{reason:'visible-profile-unavailable'});
 if(condition==='resource-rooted'){
 const substantial=unique(row.substantialRootIds),unclashed=unique(row.unclashedSubstantialRootIds);
 if(unclashed.some(id=>!substantial.includes(id)))throw Error('condition root scope mismatch');
 return result(condition,ruleId,actorId,'substantial-root-observed',exists(substantial,complete),substantial,{unclashedTruth:exists(unclashed,complete),unclashedRootIds:unclashed,clashExposedRootIds:row.clashExposedSubstantialRootIds,combinationContactIds:p.combinationContactIds});
 }
 const controllers=profiles.filter(q=>q.actorId!==actorId&&(()=>{const r=elementRelation(q.element,p.element);return r.type==='control'&&r.direction==='left-to-right';})()).map(q=>({actorId:q.actorId,edgeId:key([q.actorId,actorId,'control']),basis:q.basis,rootIds:q.rootIds,combinationContactIds:q.combinationContactIds}));
 const combinations=contacts.filter(c=>c.type==='stem.combine'&&c.slots.includes(p.slot)).map(c=>c.id);
 return result(condition,ruleId,actorId,'no-covered-visible-control-or-combination-contact',absent([...controllers,...combinations],complete),[...controllers.map(c=>c.edgeId),...combinations],{controllers,groundedControllerActorIds:controllers.filter(c=>rootedBasis.has(c.basis)).map(c=>c.actorId),combinationContactIds:combinations});
}
