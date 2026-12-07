import {SajuError} from '../../core/error.js';
import {analyzeAuxiliaryFunction,AUXILIARY_FUNCTION_VERSION} from './auxiliary-function-v1.js';
import {analyzeAuxiliaryTemporal,AUXILIARY_TEMPORAL_VERSION} from './auxiliary-temporal-v1.js';
export const AUXILIARY_SERVICE_VERSION='auxiliary-service-v1-preview';
const positions=['year','month','day','hour'];
export function analyzeAuxiliaryService(input){
 if(!input||input.policy!==AUXILIARY_SERVICE_VERSION||!input.birth)throw new SajuError('auxiliary-service-input','보조 해석 서비스 정책과 출생 정보를 확인해 주세요.');
 const detail=input.detail??'summary',selected=input.referencePositions??positions;
 if(!['summary','full'].includes(detail)||!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(p=>!positions.includes(p)))throw new SajuError('auxiliary-service-options','보조 해석 범위를 확인해 주세요.');
 const t=input.target===undefined?null:analyzeAuxiliaryTemporal({...input,policy:AUXILIARY_TEMPORAL_VERSION});
 const n=t?.natal??analyzeAuxiliaryFunction({...input,policy:AUXILIARY_FUNCTION_VERSION});
 const c=n.context,s=c.shinsal;
 const references=c.stages.references.filter(r=>selected.includes(r.position));
 // Preserve every cell referenced by the selected views and trim dependent IDs.
 const cellIds=new Set(references.flatMap(r=>r.relations.map(x=>x.id)));
 const projectCells=x=>({...x,stageCellIds:x.stageCellIds.filter(id=>cellIds.has(id))});
 const temporal=t?{status:t.status,calendar:t.transit.calendar,daeun:t.transit.daeun,layers:t.layers,arrivals:t.transit.arrivals,references:t.transit.references.filter(r=>selected.includes(r.position)),pairs:t.transit.pairs,groups:t.transit.groups,stageCells:t.stageCells.filter(x=>selected.some(p=>x.anchorId==='visible:'+p)),starGroups:t.starGroups,arrivalRoles:t.arrivalRoles,actualImpact:null}:null;
 return {version:AUXILIARY_SERVICE_VERSION,detail,status:n.status,completeHour:c.completeHour,referencePositions:[...selected],canonicalReference:'day',judgmentStatus:n.judgmentStatus,scope:n.scope,judgment:n.judgment,actors:c.actors,palaces:c.palaces.map(projectCells),lifeStages:{references,dayRelative:c.stages.dayRelative.filter(id=>cellIds.has(id)),ownPillar:c.stages.ownPillar.filter(id=>cellIds.has(id))},shinsal:{status:s.status,sources:s.sources,rules:s.rules,observations:s.observations,targetGroups:s.targetGroups,voidBranches:s.voidBranches,links:c.links.map(projectCells)},kinship:c.kinship,roles:n.roles,unresolvedRoleIds:n.unresolvedRoleIds,functionalLinks:n.links,temporal,full:detail==='full'?(t??n):null,selectionAuthority:false,empiricallyValidated:false,actualImpact:null,limitations:[...new Set([...n.limitations,...c.limitations,...s.limitations,...c.stages.limitations,...(t?.limitations??[]),'summary-selected-stage-and-transit-anchors','kinship-and-star-groups-not-anchor-filtered'])]};
}
