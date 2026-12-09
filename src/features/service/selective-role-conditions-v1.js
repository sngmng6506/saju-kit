import {analyzeClassicalStrategyJudgment,CLASSICAL_STRATEGY_JUDGMENT_VERSION} from './classical-strategy-judgment-v1.js';
import {projectSelectiveRoleConditions} from '../pattern/selective-role-conditions.js';
import {SajuError} from '../../core/error.js';
export const SELECTIVE_ROLE_CONDITIONS_VERSION='selective-role-conditions-v1-preview';
const key=JSON.stringify;
export function analyzeSelectiveRoleConditions(input){
 if(!input||input.policy!==SELECTIVE_ROLE_CONDITIONS_VERSION||input.target!==undefined)throw new SajuError('selective-role-conditions-input','선택적 역할 제한 정책과 시점을 확인해 주세요.');
 const base=analyzeClassicalStrategyJudgment({...input,policy:CLASSICAL_STRATEGY_JUDGMENT_VERSION});
 const comparison=base.resource.base.synthesis.comparison,access=comparison.interaction.synthesis.base.hidden.transit.access,cap=access.capacity,pattern=cap.v2.review.pattern;
 const candidates=comparison.natal.selection?.candidates??[];
 const frames=access.frames.map(f=>({index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const c=cap.frames[f.index].scenarios[j],raw=pattern.frames[f.index],action=cap.v2.review.action.frames[f.index];
 if(key(c.activeLayers)!==key(s.activeLayers))throw Error('selective role scenario mismatch');
 const profiles=new Map(c.profiles.map(p=>[p.actorId,p])),hidden=new Map(s.hidden.filter(h=>h.nativeActorId!==null).map(h=>[h.nativeActorId,h]));
 const contacts=action.contacts.filter(x=>x.requiredTransitLayers.every(l=>s.activeLayers.includes(l)));
 const root=(h,stem)=>({id:h.id,slot:h.slot,stem:h.stem,role:h.role,match:h.stem===stem?'exact-stem':'same-element',clashExposed:h.clashRefs.length>0,clashRefs:h.clashRefs});
 const actors=[...pattern.natalActors,...raw.arrivals].filter(a=>profiles.has(a.id)||hidden.has(a.id)).map(a=>{
 const p=profiles.get(a.id),h=hidden.get(a.id);
 const roots=p?s.hidden.filter(x=>x.bridges.some(b=>b.actorId===a.id)).map(x=>root(x,a.stem)):[root(h,a.stem)];
 return {...a,slot:p?.slot??h.slot,roots};
 });
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,contexts:projectSelectiveRoleConditions({actors,contacts,candidates,completeScope:s.completeScope}),actualOutcome:null};
 }),actualOutcome:null}));
 return {version:SELECTIVE_ROLE_CONDITIONS_VERSION,status:base.status,completeHour:base.completeHour,base,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['distinct-combination-control-clash-operations','same-element-direction-not-selective-effect','shared-physical-root-not-root-removal','unclashed-substantial-root-not-effective-preservation','natal-positional-context-only','no-transit-locality-assumption','fixed-natal-candidate-context','no-final-selection']};
}
