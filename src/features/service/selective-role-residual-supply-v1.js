import {analyzeSelectiveRoleConditions,SELECTIVE_ROLE_CONDITIONS_VERSION} from './selective-role-conditions-v1.js';
import {projectResidualRoleSupply} from '../pattern/selective-role-residual-supply.js';
import {SajuError} from '../../core/error.js';
export const SELECTIVE_ROLE_RESIDUAL_SUPPLY_VERSION='selective-role-residual-supply-v1-preview';
const key=JSON.stringify;
export function analyzeSelectiveRoleResidualSupply(input){
 if(!input||input.policy!==SELECTIVE_ROLE_RESIDUAL_SUPPLY_VERSION||input.target!==undefined)throw new SajuError('selective-role-residual-supply-input','역할 잔존 공급 정책과 시점을 확인해 주세요.');
 const base=analyzeSelectiveRoleConditions({...input,policy:SELECTIVE_ROLE_CONDITIONS_VERSION});
 const access=base.base.resource.base.synthesis.comparison.interaction.synthesis.base.hidden.transit.access,cap=access.capacity,pattern=cap.v2.review.pattern;
 const frames=base.frames.map(f=>({index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const h=access.frames[f.index].scenarios[j],c=cap.frames[f.index].scenarios[j],raw=pattern.frames[f.index];
 if(key(s.activeLayers)!==key(h.activeLayers)||key(s.activeLayers)!==key(c.activeLayers))throw Error('residual role scenario mismatch');
 const ids=new Set([...c.profiles.map(p=>p.actorId),...h.hidden.map(z=>z.nativeActorId).filter(Boolean)]);
 const actors=[...pattern.natalActors,...raw.arrivals].filter(a=>ids.has(a.id));
 const reviews=s.contexts.map(x=>projectResidualRoleSupply(x,{profiles:c.profiles,hidden:h.hidden,actors,completeScope:s.completeScope}));
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,reviews,actualOutcome:null};
 }),actualOutcome:null}));
 return {version:SELECTIVE_ROLE_RESIDUAL_SUPPLY_VERSION,status:base.status,completeHour:base.completeHour,base,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['direct-root-context-not-effective-force','generation-donor-screen-not-removal-simulation','hidden-projection-not-substitution','shared-physical-root-not-independent-capacity','other-controller-context-retained','no-recursive-supply','no-final-role-selection']};
}
