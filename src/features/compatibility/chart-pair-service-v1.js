import {analyzeChartPairPaths,CHART_PAIR_PATHS_VERSION} from './chart-pair-paths-v1.js';
import {analyzeChartPairTemporal,CHART_PAIR_TEMPORAL_VERSION} from './chart-pair-temporal-v1.js';
import {SajuError} from '../../core/error.js';
export const CHART_PAIR_SERVICE_VERSION='chart-pair-service-v1-preview';
const sides=['left','right'],positions=['year','month','day','hour'];
export function analyzeChartPairService(input){
 if(!input||input.policy!==CHART_PAIR_SERVICE_VERSION)throw new SajuError('chart-pair-service-policy','종합 관계 분석 정책을 확인해 주세요.');
 const detail=input.detail??'summary',selected=input.referencePositions??['day'];
 if(!['summary','full'].includes(detail)||!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||[...selected].some(p=>!positions.includes(p)))throw new SajuError('chart-pair-service-options','종합 관계 분석 범위를 확인해 주세요.');
 const r=input.target===undefined?analyzeChartPairPaths({...input,policy:CHART_PAIR_PATHS_VERSION}):analyzeChartPairTemporal({...input,policy:CHART_PAIR_TEMPORAL_VERSION});
 const base={version:CHART_PAIR_SERVICE_VERSION,detail,status:r.status,completeHour:r.completeHour,referencePositions:[...selected],selectionAuthority:false,empiricallyValidated:false,relationshipQuality:null,compatibilityScore:null,limitations:[...r.limitations,'summary-selected-anchor-and-functional-evidence','summary-omits-unselected-native-graphs','functional-scope-may-be-unresolved']};
 if(!r.network)return {...base,actors:[],pairs:[],references:[],contacts:null,graph:null,functional:null,temporal:null,full:null};
 const g=r.network,references=r.references.filter(a=>selected.includes(a.position)),anchorIds=new Set(references.filter(a=>a.available).map(a=>a.anchorId));
 const anchors=g.anchors.filter(a=>anchorIds.has(a.anchorId)),targetIds=new Set(anchors.map(a=>a.nodeId));
 // A functional target may also be an unselected natal anchor. The
 // projected graph must refer only to retained anchors; full retains native IDs.
 const targets=r.pathAnalysis.targets.filter(t=>targetIds.has(t.nodeId)||t.functionalRoles.length).map(t=>({...t,anchorIds:t.anchorIds.filter(id=>anchorIds.has(id))}));
 const pathIds=new Set(targets.flatMap(t=>[...t.ownThreatPathIds,...t.crossThreatPathIds]));
 const paths=r.pathAnalysis.paths.filter(p=>pathIds.has(p.id));
 const edgeIds=new Set([...anchors.flatMap(a=>[...a.ownIncomingEdgeIds,...a.ownOutgoingEdgeIds,...a.crossIncomingEdgeIds,...a.crossOutgoingEdgeIds]),...targets.flatMap(t=>[...t.ownThreatEdgeIds,...t.crossThreatEdgeIds]),...paths.flatMap(p=>p.edgeIds)]);
 for(const f of Object.values(r.functional))for(const role of f.roleInteractions)for(const rel of role.relations)for(const id of rel.edgeIds)edgeIds.add(id);
 const edges=[...g.ownEdgeLinks,...g.crossEdges].filter(e=>edgeIds.has(e.id));
 // Keep all contacts as a small independent comparison; trim their
 // matrix references only after resolving selected graph witnesses.
 const pairIds=new Set([...references.flatMap(a=>a.pairIds),...edges.flatMap(e=>e.actorPairIds??[])]);
 const pairs=r.pairs.filter(p=>pairIds.has(p.id));
 const contacts={occurrences:r.contacts.occurrences,pairs:r.contacts.pairs.map(p=>({...p,actorPairIds:p.actorPairIds.filter(id=>pairIds.has(id))})),crossGroups:r.contacts.crossGroups,natalGroups:Object.fromEntries(sides.map(s=>[s,r.contacts.natal[s].groups])),relationPolicy:r.contacts.relationPolicy};
 const functional=Object.fromEntries(sides.map(side=>{const f=r.functional[side];return [side,{...f,roleCoverage:{status:f.scope==='restricted'?'restricted':f.roleInteractions.length?'observed':f.unresolvedRoleIds.length?'identity-unresolved':'no-selected-role-observed',observed:f.roleInteractions.length,unresolved:f.unresolvedRoleIds.length}}];}));
 const temporal=r.temporal?{calendar:r.temporal.calendar,arrivals:r.temporal.arrivals,views:Object.fromEntries(sides.map(side=>[side,{...r.temporal.views[side],arrivals:r.temporal.views[side].arrivals.map(a=>({...a,anchorRelations:a.anchorRelations.filter(x=>anchorIds.has(x.actorId))})),ownObservations:{status:r.temporal.own[side].status,arrivals:r.temporal.own[side].arrivals,pairs:r.temporal.own[side].pairs,groups:r.temporal.own[side].groups}}])),actualImpact:null}:null;
 return {...base,actors:r.actors,pairs,references,contacts,graph:{nodes:g.nodes,edges,anchors,targets,paths},functional,temporal,full:detail==='full'?r:null};
}
