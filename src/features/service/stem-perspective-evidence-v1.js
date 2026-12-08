import {SajuError} from '../../core/error.js';
import {STEM_PERSPECTIVES_VERSION,projectStemPerspectives} from './stem-perspectives-v1.js';
import {COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';
import {selectComprehensiveTopicEvidence,COMPREHENSIVE_TOPIC_VERSION,comprehensiveTopics} from './comprehensive-topic-v1.js';

export const STEM_PERSPECTIVE_EVIDENCE_VERSION='stem-perspective-evidence-v1-preview';
const positions=['year','month','day','hour'];
const bad=()=>new SajuError('stem-perspective-evidence-input','천간별 해설 근거의 정책과 기준을 확인해 주세요.');
const unique=xs=>[...new Set(xs)].sort();
const guidance={
 year:{focus:'연간이 원국의 다른 구성과 맺는 관계',scope:'traditional-pillar-role-inspired-extension',question:'연간의 생조와 제약은 어디에서 관측되는가?'},
 month:{focus:'월령 환경과 월간의 기능적 관계',scope:'traditional-pillar-role-inspired-extension',question:'월간의 기능을 뒷받침하거나 제약하는 구조는 무엇인가?'},
 day:{focus:'일간 중심의 상대적 기능 구조',scope:'canonical-anchor-structural-context',question:'일간의 생조·극제·발산 관계는 어떻게 연결되는가?'},
 hour:{focus:'시간의 기능과 다른 천간의 연결',scope:'traditional-pillar-role-inspired-extension',question:'시간이 다른 구성의 지원·제약 경로에 어떻게 참여하는가?'}
};
const summaries=['directed-structure-observed','coexistence-only','not-observed','undetermined'];
// This is an editorial summary of structural witnesses, not a weighted
// judgment. Retain every distinct blocker and edge; representative tuples
// illustrate a group, not the strongest or most likely formation.
export function summarizeStemPerspectives(source,{policy}={}){
 if(source?.version!==STEM_PERSPECTIVES_VERSION||policy!==STEM_PERSPECTIVE_EVIDENCE_VERSION)throw bad();
 const base={version:STEM_PERSPECTIVE_EVIDENCE_VERSION,sourceVersion:STEM_PERSPECTIVES_VERSION,status:source.status,completeHour:source.completeHour,canonicalReference:'day',selectedPositions:[...source.selectedPositions],
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:[...source.limitations,'editorial-guidance-not-classical-personality-doctrine','witness-group-summary-not-lossless-tuple-list','representative-first-not-best','edge-screen-not-confirmed-effect','same-edge-different-anchor-role-not-conflict','no-independent-vote-from-shared-evidence']};
 if(source.status==='restricted')return {...base,actors:[],edges:[],paths:[],views:[],pairs:[],sharedRoots:[],sharedEdgeRoles:[],sharedMotifEdgeIds:[]};
 const byEdge=new Map(source.edges.map(e=>[e.id,e]));
 const edge=id=>{const e=byEdge.get(id);if(!e)throw bad();return e;};
 const usages=new Map(),motifUsage=new Map();
 const views=source.views.map(v=>{
  const {motifs,...rest}=v;
  const reviewGuidance={...guidance[v.position],label:v.label,traditionalRole:v.traditionalRole,mayClaimPersonalOutcome:false,mayClaimClassicalFormation:false};
  const counts=Object.fromEntries(summaries.map(k=>[k,motifs.filter(m=>m.status===k).length]));
  if(!v.available)return {...rest,reviewGuidance,coverage:{returnedMotifs:0,counts},motifs:[]};
  const c=v.context;
  for(const [role,ids] of [['support',c.supportEdgeIds],['pressure',c.pressureEdgeIds],['output',c.outputEdgeIds],['control',c.controlEdgeIds]])for(const id of ids){
   edge(id);if(!usages.has(id))usages.set(id,[]);usages.get(id).push({position:v.position,role});
  }
  const rows=motifs.map(m=>{
   const {witnesses,...meta}=m;
   const groups=new Map();
   for(const w of witnesses){
    const required=w.edgeIds.map(edge),anchor=w.anchorEdgeIds.map(edge);
    const screen=w.allEdgeScreensMet?'screen-met':required.some(e=>e.screen==='unresolved')?'unresolved':'requires-review';
    const key=screen+':'+w.sharedPhysicalSlot;
    if(!groups.has(key))groups.set(key,{screen,sharedPhysicalSlot:w.sharedPhysicalSlot,witnessCount:0,requiredEdgeIds:new Set(),anchorEdgeIds:new Set(),requiredBlockers:new Set(),anchorBlockers:new Set(),example:structuredClone(w),effective:null});
    const g=groups.get(key);g.witnessCount++;
    for(const e of required){g.requiredEdgeIds.add(e.id);for(const b of e.blockers)g.requiredBlockers.add(b);
     if(!motifUsage.has(e.id))motifUsage.set(e.id,new Map());
     const k=v.position+':'+m.id;motifUsage.get(e.id).set(k,{position:v.position,motifId:m.id});
    }
    for(const e of anchor){g.anchorEdgeIds.add(e.id);for(const b of e.blockers)g.anchorBlockers.add(b);}
   }
   const evidenceGroups=[...groups.values()].map(g=>({...g,requiredEdgeIds:unique(g.requiredEdgeIds),anchorEdgeIds:unique(g.anchorEdgeIds),requiredBlockers:unique(g.requiredBlockers),anchorBlockers:unique(g.anchorBlockers)}));
   return {...meta,witnessCount:witnesses.length,evidenceGroups,independentWitnessCount:null};
  });
  const supportRoots=c.roots.filter(r=>r.role!=='residual'&&!r.clashExposed).map(r=>r.actorId);
  const exposedRoots=c.roots.filter(r=>r.clashExposed).map(r=>r.actorId);
  const residualRoots=c.roots.filter(r=>r.role==='residual').map(r=>r.actorId);
  // No score, strength class or net favorable label is inferred.
  const review={substantialUnexposedRootIds:unique(supportRoots),clashExposedRootIds:unique(exposedRoots),residualRootIds:unique(residualRoots),
   pressureWithObservedPathIds:c.pressureReviews.filter(r=>r.pathState==='observed').map(r=>r.pressureEdgeId),
   pressureWithoutObservedPathIds:c.pressureReviews.filter(r=>r.pathState==='not-observed').map(r=>r.pressureEdgeId),
   pressurePathUndeterminedIds:c.pressureReviews.filter(r=>r.pathState==='undetermined').map(r=>r.pressureEdgeId),
   blockedEdgeIds:unique([...c.supportEdgeIds,...c.pressureEdgeIds,...c.outputEdgeIds,...c.controlEdgeIds].filter(id=>edge(id).blockers.length)),effectiveBalance:null};
  return {...rest,reviewGuidance,review,coverage:{returnedMotifs:motifs.length,counts},motifs:rows};
 });
 const sharedEdgeRoles=[...usages].filter(([,rows])=>new Set(rows.map(r=>r.position)).size>1).map(([edgeId,uses])=>({edgeId,uses,independentEvidence:false,judgmentConflict:false}));
 // Motif memberships are already recoverable from every group's requiredEdgeIds.
 const sharedMotifEdgeIds=unique([...motifUsage].filter(([,uses])=>uses.size>1).map(([edgeId])=>edgeId));
 return structuredClone({...base,actors:source.actors,edges:source.edges,paths:source.paths,views,pairs:source.pairs,sharedRoots:source.sharedRoots,sharedEdgeRoles,sharedMotifEdgeIds});
}
// Consumer-facing bridge to the existing comprehensive topic workflow.
// Optional canonical packet is kept separate, never treated as an
// additional vote for a non-day analogue. No model call or prompt.
export function selectStemPerspectiveEvidence(result,input={}){
 if(result?.version!==COMPREHENSIVE_CHART_VERSION||input.policy!==STEM_PERSPECTIVE_EVIDENCE_VERSION||
 (input.canonicalTopic!==undefined&&!comprehensiveTopics.includes(input.canonicalTopic))||
 (input.referencePositions!==undefined&&(!Array.isArray(input.referencePositions)||!input.referencePositions.length||new Set(input.referencePositions).size!==input.referencePositions.length||input.referencePositions.some(p=>!positions.includes(p))))||
 (input.includeNonMatches!==undefined&&typeof input.includeNonMatches!=='boolean'))throw bad();
 const raw=projectStemPerspectives(result,{policy:STEM_PERSPECTIVES_VERSION,referencePositions:input.referencePositions,includeNonMatches:input.includeNonMatches??true});
 const summary=summarizeStemPerspectives(raw,{policy:STEM_PERSPECTIVE_EVIDENCE_VERSION});
 return {...summary,judgmentStatus:result.modules.unified.natal.packet.status,
 canonicalContext:input.canonicalTopic===undefined?null:selectComprehensiveTopicEvidence(result,{policy:COMPREHENSIVE_TOPIC_VERSION,topic:input.canonicalTopic})};
}
