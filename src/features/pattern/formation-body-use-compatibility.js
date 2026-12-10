import {partitionBalanceFormation} from './formation-balance-compatibility.js';
const unique=xs=>[...new Set(xs)];
// These are exact occurrence-role links under each existing natal body/use
// scenario, not a selection of that scenario or a physical recovery proof.
export function reviewBodyUseScenario(formula,candidate,interaction,contextId,scenario,assumptions=new Map()){
 const bodies=new Set(scenario.bodyActorIds),uses=new Set(scenario.useActorIds);
 const routeById=new Map(candidate.routes.map(r=>[r.id,r])),fpById=new Map(interaction.footprints.map(f=>[f.routeId,f]));
 const refs=[];
 for(const route of candidate.routes){
 if(!route.grounded)continue;
 const fp=fpById.get(route.id);if(!fp)throw Error('body-use footprint missing');
 const roles=Object.entries(route.roles).flatMap(([role,actorId])=>[...(bodies.has(actorId)?[{role,actorId,bodyUseRole:'body'}]:[]),...(uses.has(actorId)?[{role,actorId,bodyUseRole:'use'}]:[])]);
 const designatedUseActorIds=unique(roles.filter(x=>x.bodyUseRole==='use'&&(route.kind==='rescue'?x.role==='helper':route.kind==='support'&&['helper','controller'].includes(x.role))).map(x=>x.actorId));
 const edges=fp.edges.flatMap(e=>{
 const fromBody=bodies.has(e.fromActorId),toBody=bodies.has(e.toActorId),fromUse=uses.has(e.fromActorId),toUse=uses.has(e.toActorId);
 if(!fromBody&&!toBody&&!fromUse&&!toUse)return [];
 // Only exact directed endpoints. Inherited threat edges within a rescue
 // are contacts, never counted as a new injury or independent recovery.
 return [{edgeId:e.id,kind:e.kind,fromActorId:e.fromActorId,toActorId:e.toActorId,fromBody,toBody,fromUse,toUse,actualEffect:null}];
 });
 const bodyPressure=route.kind==='damage'&&edges.some(e=>e.kind==='control'&&e.toBody);
 if(roles.length||edges.length)refs.push({routeId:route.id,kind:route.kind,roles,designatedUseActorIds,bodyPressure,edges,threatRouteIds:route.threatRouteIds,actualEffect:null});
 }
 const positiveIds=refs.filter(x=>x.designatedUseActorIds.length).map(x=>x.routeId),damageIds=refs.filter(x=>x.bodyPressure).map(x=>x.routeId);
 const rescueLinks=refs.filter(x=>x.kind==='rescue'&&x.designatedUseActorIds.length).flatMap(x=>x.threatRouteIds.filter(id=>damageIds.includes(id)).map(threatRouteId=>{
 if(routeById.get(threatRouteId)?.kind!=='damage')throw Error('body-use rescue target mismatch');
 return {rescueRouteId:x.routeId,threatRouteId,helperActorIds:x.designatedUseActorIds,actualRecovery:null};
 }));
 const partition=bodies.size&&uses.size?partitionBalanceFormation(formula,positiveIds,damageIds,assumptions):null;
 return {contextId,scenarioId:scenario.id,assumption:scenario.assumption,bodyActorIds:[...bodies],useActorIds:[...uses],refs,rescueLinks,partition,actualApplicability:null,actualUse:null};
}
