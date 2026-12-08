import {observeSourceViews} from './source-view-audit-v1.js';
import {observeDitiansuiTendency} from './ditiansui-tendency-v1.js';
import {observeSourceSeasonalContacts} from './source-seasonal-contact-v1.js';
import {observeSanmingActionContext} from './sanming-action-context-v1.js';
import {observeMingliRoleBalance} from './mingli-role-balance-v1.js';
import {observeMingliFormation} from './mingli-formation-v1.js';
// A comparison is indexed by exact physical occurrence and directed edge.
// Repeated references to a shared upstream observation are not independent votes.
export function observeSourceComparison(input,shared=null){
 const inventory=observeSourceViews(input,shared);
 const base={version:'source-comparison-v1-research',selectionAuthority:false,actualOutcome:null,limitations:['shared-native-observations-not-independent-corroboration','different-purposes-not-logical-contradictions','mask-not-real-supply-loss','unresolved-predicates-not-negative-evidence','no-doctrine-winner']};
 if(inventory.scope==='restricted')return {...base,status:'restricted',inventory,views:null,actors:[],edges:[],routes:[],summary:null};
 const tendency=observeDitiansuiTendency(input,shared),seasonal=observeSourceSeasonalContacts(input,shared),sanming=observeSanmingActionContext(input,shared),balance=observeMingliRoleBalance(input,shared),formation=observeMingliFormation(shared?{...input,saju:shared.prepared.saju}:input);
 const views={tendency,seasonal,sanming,balance,formation};
 if([tendency,sanming,balance,formation].some(v=>v.status!=='diagnostic')||!['diagnostic','source-unavailable'].includes(seasonal.status))return {...base,status:'native-evidence-unavailable',inventory,views,actors:[],edges:[],routes:[],summary:null};
 const byId=new Map(balance.actors.map(a=>[a.id,a]));
 const sanEdges=new Map(sanming.actions.map(a=>[a.edgeId,a]));
 const key=x=>JSON.stringify([x.candidateId,x.ruleId,x.witnessId]);
 const seasonalRoutes=new Map(seasonal.routes.map(r=>[key(r),r]));
 const actors=balance.actors.map(a=>({actorId:a.id,role:a.role,layer:a.layer,tendencyFrontier:tendency.frontierIds.includes(a.id),seasonalRefs:seasonal.groups.flatMap(g=>g.requirements.filter(s=>s.visibleIds.includes(a.id)||s.hiddenIds.includes(a.id)).map(s=>({groupId:g.id,stem:s.stem,scope:s.visibleIds.includes(a.id)?'exact-visible':'exact-hidden'}))),actualFavorability:null}));
 const edges=balance.actions.map(e=>{
  const n=sanEdges.get(e.id);
  if(!n||n.from!==e.from||n.to!==e.to||n.kind!==e.kind)throw Error('source edge identity mismatch');
  const tendencyRefs=tendency.tendencies.flatMap(t=>[['incomingGenerationIds','supply'],['outgoingGenerationIds','drain'],['incomingControlIds','pressure'],['outgoingControlIds','control']].filter(([k])=>t[k].includes(e.id)).map(([,orientation])=>({actorId:t.actorId,orientation})));
  const roleRefs=balance.roles.flatMap(r=>r.contexts.filter(c=>c.edgeId===e.id).map(c=>({role:r.role,orientation:c.orientation})));
  return {edgeId:e.id,from:e.from,to:e.to,kind:e.kind,tendencyRefs,roleRefs,clauseRefs:n.clauseRefs,nativeProofScope:n.scope,modeledState:n.native?.combined?.state??null,meaning:'shared-observation-distinct-purpose',actualEffect:null};
 });
 const edgeById=new Map(edges.map(e=>[e.edgeId,e]));
 const routes=sanming.routeContexts.map(r=>{
  const s=seasonalRoutes.get(key(r));
  const bindings=r.bindings.map(b=>({from:b.from,to:b.to,kind:b.kind,scope:b.scope,anchorId:b.anchorId,edgeId:b.edgeId,linked:b.edgeId!==null&&edgeById.has(b.edgeId)}));
  const seasonalContexts=(s?.contexts??[]).flatMap(c=>c.groups.map(g=>({scope:c.scope,anchorId:c.anchorId,groupId:g.groupId,completeGroupLostUnderMask:g.completeGroupLostUnderMask,contactedIds:[...new Set(g.requirements.flatMap(q=>q.contactedIds))],meaning:'potential-objective-interference-review',actualConflict:null})));
  return {candidateId:r.candidateId,ruleId:r.ruleId,witnessId:r.witnessId,kind:r.kind,bindings,seasonalContexts,sharedPurposeEdgeIds:[...new Set(bindings.filter(b=>b.linked&&edgeById.get(b.edgeId).tendencyRefs.length&&edgeById.get(b.edgeId).roleRefs.length).map(b=>b.edgeId))],logicalConflict:null};
 });
 return {...base,status:'diagnostic',inventory,views,actors,edges,routes,summary:{sharedObservationEdges:edges.filter(e=>e.tendencyRefs.length&&e.roleRefs.length).length,seasonalContactContexts:routes.reduce((n,r)=>n+r.seasonalContexts.length,0),maskLossContexts:routes.reduce((n,r)=>n+r.seasonalContexts.filter(c=>c.completeGroupLostUnderMask).length,0),logicalConflictStatus:'not-established',confirmedConflicts:null}};
}
