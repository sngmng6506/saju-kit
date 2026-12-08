import {analyzeCrossSchoolIdentity,bindCrossSchoolActor,CROSS_SCHOOL_IDENTITY_VERSION} from './cross-school-identity-v1.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';
import {projectMangpaiWork,MANGPAI_WORK_VERSION} from './mangpai-work-v1.js';
import {MANGPAI_CONVENTION} from './mangpai-foundation-v1.js';
import {projectBodyUseReview,BODY_USE_REVIEW_VERSION} from './body-use-review-v1.js';
import {BODY_USE_CONVENTION} from './body-use-v1.js';
import {analyzeFlowRecovery,FLOW_RECOVERY_VERSION} from './flow-recovery-v1.js';
import {FLOW_ORIENTATION_CONVENTION} from './flow-orientation-v1.js';
import {SajuError} from '../../core/error.js';

export const CROSS_SCHOOL_ACTION_VERSION='cross-school-action-v1-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)];
const bad=()=>new SajuError('cross-school-action-input','학파 간 작용 분석 정책 및 관례를 확인해 주세요.');
export function analyzeCrossSchoolAction(input){
 if(!input||input.policy!==CROSS_SCHOOL_ACTION_VERSION||input.mangpaiConvention!==MANGPAI_CONVENTION||input.bodyUseConvention!==BODY_USE_CONVENTION||input.flowConvention!==FLOW_ORIENTATION_CONVENTION||!['day-only','day-hour'].includes(input.partition)||input.target!==undefined||input.targets!==undefined)throw bad();
 const {birth,birthBasis}=input;
 const identity=analyzeCrossSchoolIdentity({birth,birthBasis,policy:CROSS_SCHOOL_IDENTITY_VERSION});
 const chart=analyzeComprehensiveChart({birth,birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 const mangpai=projectMangpaiWork(chart,{policy:MANGPAI_WORK_VERSION,convention:input.mangpaiConvention,partition:input.partition});
 const bodyUse=projectBodyUseReview(chart,{policy:BODY_USE_REVIEW_VERSION,convention:input.bodyUseConvention});
 const flow=analyzeFlowRecovery({birth,birthBasis,policy:FLOW_RECOVERY_VERSION,convention:input.flowConvention});
 const native=flow.base.base.base.base;
 for(const source of [mangpai.foundation.actors,bodyUse.body.actors])for(const a of source)if(bindCrossSchoolActor(identity,a).status!=='bound')throw Error('cross-school actor identity mismatch');
 for(const o of native.occurrences){const a=identity.actors.find(a=>a.id===o.id);if(!a||a.graphNodeId!==o.nodeId||a.layer!==o.layer)throw Error('cross-school occurrence graph mismatch');}
 const actorIds=new Set(identity.actors.map(a=>a.id));
 const edges=new Map();
 const addEdge=(module,e)=>{
 if(!actorIds.has(e.from)||!actorIds.has(e.to))throw Error('cross-school edge endpoint mismatch');
 const id=key([e.from,e.to,e.kind]);
 if(!edges.has(id))edges.set(id,{id,from:e.from,to:e.to,kind:e.kind,refs:[],independentEvidence:false,actualEffect:null});
 edges.get(id).refs.push({module,sourceId:e.id,screen:e.screen,blockers:e.blockers});
 return id;
 };
 const maps={mangpai:new Map(),bodyUse:new Map(),flow:new Map()};
 for(const [module,rows] of [['mangpai',mangpai.foundation.edges],['bodyUse',bodyUse.body.edges]])for(const e of rows)maps[module].set(e.id,addEdge(module,e));
 const graph=new Map(native.flow.edges.map(e=>[e.id,e]));
 for(const g of native.edgeEvidence)for(const e of g.alternatives)maps.flow.set(e.id,addEdge('flow',{...e,kind:graph.get(g.edgeId).type}));
 const rows=[];
 const add=(module,kind,sourceId,actors,edgeIds,roles,contextActorIds=[])=>{
 if([...actors,...contextActorIds].some(id=>!actorIds.has(id)))throw Error('cross-school record actor mismatch');
 const ids=edgeIds.map(id=>{const e=maps[module].get(id);if(!e)throw Error('cross-school source edge mismatch');return e;});
 rows.push({id:key([module,kind,sourceId]),module,kind,sourceId,actorIds:unique(actors),contextActorIds:unique(contextActorIds),edgeIds:unique(ids),roles,independentEvidence:false,actualEffect:null});
 };
 for(const c of mangpai.candidates)add('mangpai','work',c.id,c.participantIds,c.edgeIds,c.assignments);
 for(const p of bodyUse.pairs)add('bodyUse','pair',p.id,[p.bodyActorId,p.useActorId],p.directEdgeId?[p.directEdgeId]:[],[{actorId:p.bodyActorId,role:'body'},{actorId:p.useActorId,role:'use'}]);
 for(const c of bodyUse.contexts)for(const s of c.scenarios)add('bodyUse','scenario',key([c.id,s.id]),[...s.bodyActorIds,...s.useActorIds],[],[...s.bodyActorIds.map(actorId=>({actorId,role:'body'})),...s.useActorIds.map(actorId=>({actorId,role:'use'}))]);
 for(const p of flow.base.base.paths)for(const w of p.witnesses)add('flow','generation-path',w.id,w.actorIds,w.edgeIds,w.actorIds.map((actorId,i)=>({actorId,role:i===0?'source':i===w.actorIds.length-1?'sink':'intermediate'})));
 const pressureById=new Map(flow.base.pressures.map(p=>[p.id,p]));
 for(const a of flow.alternatives){const p=pressureById.get(a.threatId);add('flow','remedy',a.id,[p.sourceActorId,p.targetActorId,a.helperId],[a.threatId,...a.edgeIds],[{actorId:p.sourceActorId,role:'controller'},{actorId:p.targetActorId,role:'target'},{actorId:a.helperId,role:'helper'}]);}
 const recordIndex=new Map();for(const row of rows)for(const id of row.edgeIds){if(!recordIndex.has(id))recordIndex.set(id,[]);recordIndex.get(id).push(row);}
 const sharedEdges=[...edges.values()].map(e=>({ ...e,recordIds:(recordIndex.get(e.id)??[]).map(r=>r.id),recordModules:unique((recordIndex.get(e.id)??[]).map(r=>r.module))}));
 const actorIndex=identity.actors.map(a=>({actorId:a.id,recordIds:rows.filter(r=>r.actorIds.includes(a.id)).map(r=>r.id),contextRecordIds:rows.filter(r=>r.contextActorIds.includes(a.id)).map(r=>r.id)}));
 return {version:CROSS_SCHOOL_ACTION_VERSION,status:identity.status,completeHour:identity.completeHour,identity,modules:{mangpai,bodyUse,flow},rows,edges:sharedEdges,actorIndex,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['shared-directed-occurrence-edge-not-independent-evidence','source-screen-preserved-not-unified','body-use-roles-not-equivalent-between-schools','scenario-membership-not-directed-witness','no-effective-action-or-school-selection']};
}
