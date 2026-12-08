import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {lifeStage} from '../../core/root-dynamics.js';
import {validateNatalPillars} from '../../core/natal.js';
import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from '../reference/reference-network-v1.js';
import {projectReferenceReading} from '../reference/reference-reading-v1.js';
import {listFunctionalPatterns} from '../auxiliary/functional-patterns-v1.js';
import {lookupXunVoid} from '../auxiliary/multi-gongmang-v1.js';
import {COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';

export const STEM_PERSPECTIVES_VERSION='stem-perspectives-v1-preview';
const positions=['year','month','day','hour'];
const bad=()=>new SajuError('stem-perspectives-input','천간별 확장 관점 정책 및 분석 범위를 확인해 주세요.');
function options(input){
 if(!input||input.policy!==STEM_PERSPECTIVES_VERSION||
 (input.referencePositions!==undefined&&(!Array.isArray(input.referencePositions)||!input.referencePositions.length||new Set(input.referencePositions).size!==input.referencePositions.length||input.referencePositions.some(p=>!positions.includes(p))))||
 (input.includeNonMatches!==undefined&&typeof input.includeNonMatches!=='boolean'))throw bad();
 return {referencePositions:input.referencePositions??positions,includeNonMatches:input.includeNonMatches??false};
}
export function analyzeStemPerspectives(input){
 const opts=options(input);
 if(!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||input.target!==undefined||input.targets!==undefined)throw bad();
 return project(getSaju(input.birth),input.birthBasis,opts);
}
// Same-request trusted comprehensive result, no calendar or judgment rerun.
// Use full reference network when already captured; otherwise derive neutral
// reference network from the existing pillars (not from an invented birth).
export function projectStemPerspectives(result,input){
 const opts=options(input);
 if(result?.version!==COMPREHENSIVE_CHART_VERSION||!['verified-chart','provisional-chart'].includes(result.birthBasis))throw bad();
 const u=result.modules.unified;
 return project({pillars:u.chart.pillars},result.birthBasis,opts,u.natal.reference.full);
}
function project(chart,birthBasis,opts,existing=null){
 const p=validateNatalPillars(chart),completeHour=p.hour!==null;
 const base={version:STEM_PERSPECTIVES_VERSION,canonicalReference:'day',completeHour,selectedPositions:[...opts.referencePositions],selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['non-day-relative-analogues-not-rebased-classical-judgments','motif-role-label-not-classical-formation','directed-edges-not-effective-action','no-support-minus-pressure-score','shared-slot-and-root-not-independent-supply','missing-hour-not-negative-evidence','no-personality-or-event-prediction']};
 if(birthBasis==='provisional-chart')return {...base,status:'restricted',actors:[],edges:[],paths:[],views:[],pairs:[],sharedRoots:[]};
 const n=existing?.version===REFERENCE_NETWORK_VERSION?existing:analyzeReferenceNetwork({saju:chart,policy:REFERENCE_NETWORK_VERSION});
 const reading=projectReferenceReading(n);
 const allEdges=n.forceEvidence.edges,edgeBy=new Map(allEdges.map(e=>[e.id,e])),usedEdges=new Set(),usedPaths=new Set();
 const graphByActor=new Map(n.forceEvidence.occurrenceNodes.map(a=>[a.actorId,a.graphNodeId]));
 const byId=new Map(n.actors.map(a=>[a.id,a]));
 const catalog=listFunctionalPatterns();
 const edgeFor=(a,b,kind)=>{const e=edgeBy.get(a+'>'+b);return e?.kind===kind?e:null;};
 const take=e=>{usedEdges.add(e.id);return e.id;};
 const relationState=ids=>ids.length?'observed':completeHour?'not-observed':'undetermined';
 const views=n.references.filter(r=>opts.referencePositions.includes(r.position)).map(r=>{
  const read=reading.views.find(v=>v.position===r.position);
  const head={position:r.position,available:r.available,anchorId:r.anchorId,label:read.label,traditionalRole:read.traditionalRole,question:read.question,
   scope:r.position==='day'?'canonical-relative-structure':'extended-relative-structure'};
  if(!r.available)return {...head,anchor:null,relations:[],context:null,motifs:[],lifeStages:[],voidContext:null};
  const a=byId.get(r.anchorId),rels=r.relations.filter(x=>!x.self);
  const anchorEdges=allEdges.filter(e=>e.from===a.id||e.to===a.id);
  const group=(kind,incoming)=>anchorEdges.filter(e=>e.kind===kind&&(incoming?e.to===a.id:e.from===a.id)).map(take);
  const support=group('generate',true),pressure=group('control',true),output=group('generate',false),control=group('control',false);
  const pressureReviews=pressure.map(id=>{
   const e=edgeBy.get(id),paths=n.network.paths.filter(x=>x.target===r.force.graphNodeId&&x.threat===graphByActor.get(e.from));
   for(const x of paths)usedPaths.add(x.id);
   return {pressureEdgeId:id,pathIds:[...new Set(paths.map(x=>x.id))],pathState:relationState(paths),effectiveRecovery:null};
  });
  const motifs=catalog.map(m=>{
   const roleInventory=m.roles.map((g,i)=>({role:i,tenGods:g,actorIds:rels.filter(x=>g.includes(x.tenGod)).map(x=>x.targetId)}));
   const witnesses=[];
   // Bind every required edge to the same participant tuple; never join
   // separate co-occurrences into a compound path. Native edge screens
   // retain hidden-access, locality, contact and root blockers.
   function visit(ids){
    const i=ids.length;
    if(i===roleInventory.length){
     const es=m.edges.map(([j,k,kind])=>edgeFor(ids[j],ids[k],kind));
     if(es.some(e=>!e))return;
     const slots=ids.map(id=>{const a=byId.get(id);return a.position+':'+a.layer;});
     const anchorEdges=allEdges.filter(e=>ids.includes(e.from)&&e.to===r.anchorId||e.from===r.anchorId&&ids.includes(e.to));
     witnesses.push({participantIds:[...ids],edgeIds:es.map(take),anchorEdgeIds:anchorEdges.map(take),sharedPhysicalSlot:new Set(slots).size<slots.length,allEdgeScreensMet:es.every(e=>e.screen==='root-and-locality-screen-met'),effective:null});
     return;
    }
    for(const id of roleInventory[i].actorIds){
     if(ids.includes(id))continue;
     const next=[...ids,id];
     if(m.edges.some(([j,k,kind])=>j<next.length&&k<next.length&&!edgeFor(next[j],next[k],kind)))continue;
     visit(next);
    }
   }
   visit([]);
   const coexistence=roleInventory.every(x=>x.actorIds.length)?'observed':completeHour?'not-observed':'undetermined';
   return {id:m.id,analogueLabel:m.name,hanja:m.hanja,scope:'relative-role-analogue',roleInventory,requiredEdges:m.edges,coexistence,
    status:witnesses.length?'directed-structure-observed':coexistence==='observed'?'coexistence-only':coexistence,witnesses,
    sourcePatternId:m.id,mayAttributeClassicalFormation:false,actualFormation:null};
  });
  const roots=r.force.roots.map(x=>({...x,actorId:'hidden:'+x.position+':'+x.stem}));
  const xun=lookupXunVoid(p[r.position]);
  return {...head,anchor:{...a,canonicalTenGod:read.anchor.canonicalTenGod},relations:rels,
   context:{month:structuredClone(r.context.month),rootPresence:structuredClone(r.context.rootPresence),roots,forceProfile:structuredClone(r.force.profile),
    diagnostics:structuredClone(r.force.diagnostics),peerActorIds:[...r.context.groups.peer],
    supportEdgeIds:support,pressureEdgeIds:pressure,outputEdgeIds:output,controlEdgeIds:control,
    supportState:relationState(support),pressureState:relationState(pressure),pressureReviews,
    contacts:structuredClone(r.context.contacts),branchGroups:structuredClone(r.context.branchGroups),effectiveForce:null},
   motifs:opts.includeNonMatches?motifs:motifs.filter(m=>m.status!=='not-observed'),
   lifeStages:positions.filter(pos=>p[pos]).map(pos=>({position:pos,branch:p[pos].branch,stage:lifeStage(a.stem,p[pos].branch),effective:null})),
   voidContext:{scope:r.position==='day'?'canonical-day':r.position==='year'?'classical-year-context':'structural-extension',xun,targets:positions.filter(pos=>pos!==r.position).map(pos=>({position:pos,branch:p[pos]?.branch??null,matched:p[pos]?xun.voidBranches.includes(p[pos].branch):null})),actualImpact:null}};
 });
 const pairs=[];
 for(const [i,a] of views.entries())for(const b of views.slice(i+1)){
  if(!a.available||!b.available)continue;
  const av=a.relations.find(r=>r.targetId===b.anchorId),bv=b.relations.find(r=>r.targetId===a.anchorId);
  const e=edgeBy.get(a.anchorId+'>'+b.anchorId)??edgeBy.get(b.anchorId+'>'+a.anchorId);
  const sharedRootIds=n.network.sharedRoots.filter(r=>r.uses.some(u=>u.anchorId===a.anchorId)&&r.uses.some(u=>u.anchorId===b.anchorId)).map(r=>r.actorId);
  const paths=n.network.paths.filter(x=>[a.anchorId,b.anchorId].some(id=>graphByActor.get(id)===x.target)&&[a.anchorId,b.anchorId].some(id=>graphByActor.get(id)===x.helper||graphByActor.get(id)===x.threat));
  for(const x of paths)usedPaths.add(x.id);
  const comparison=n.forceEvidence.comparisons.find(c=>c.left===a.anchorId&&c.right===b.anchorId);
  pairs.push({left:a.position,right:b.position,leftRelativeTenGod:av.tenGod,rightRelativeTenGod:bv.tenGod,elementRelation:av.elementRelation,
   directedEdgeId:e?take(e):null,sharedRootIds,pathIds:[...new Set(paths.map(x=>x.id))],comparison:structuredClone(comparison??null),effectiveInterference:null});
 }
 const anchors=new Set(views.filter(v=>v.available).map(v=>v.anchorId));
 const sharedRoots=n.network.sharedRoots.map(r=>({...r,uses:r.uses.filter(u=>anchors.has(u.anchorId))})).filter(r=>r.uses.length>1);
 // Paths are graph-node witnesses, not occurrence witnesses; embed graph
 // edges once so every path's native evidence can be inspected.
 const paths=[...new Map(n.network.paths.filter(x=>usedPaths.has(x.id)).map(x=>[x.id,x])).values()].map(x=>({...x,edges:x.edgeIds.map(id=>n.network.edges.find(e=>e.id===id))}));
 return structuredClone({...base,status:completeHour?'diagnostic':'partial',actors:n.actors,edges:allEdges.filter(e=>usedEdges.has(e.id)),paths,views,pairs,sharedRoots});
}
