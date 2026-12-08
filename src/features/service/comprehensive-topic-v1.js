import {SajuError} from '../../core/error.js';
import {COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';
import {createUnifiedEvidenceIndex} from './unified-evidence-v1.js';
import {selectUnifiedTopicEvidence,unifiedExplanationTopics,UNIFIED_TOPIC_VERSION} from './unified-topic-v1.js';
import {expandClassicalPatterns} from '../auxiliary/classical-patterns-v1.js';

export const COMPREHENSIVE_TOPIC_VERSION='comprehensive-topic-v1-preview';
export const comprehensiveTopics=Object.freeze([...unifiedExplanationTopics,'classical','cycles','shinsal']);
const bad=()=>new SajuError('comprehensive-topic-input','종합 해설 주제 및 근거 범위를 확인해 주세요.');
const own=(o,k)=>o!==null&&o!==undefined&&Object.hasOwn(o,k);
const read=(o,path)=>{for(const k of path){if(!own(o,k))throw bad();o=o[k];}return o;};
const key=JSON.stringify;
const same=(a,b)=>key(a)===key(b);
const cycleNames=['nayinTaiyuan','minggongShengong','minorLuck','gongmang','shinsal','lifeStages'];
const domainTopics=['wealth','career','social','relationships','disposition','learning'];
const routeIdentity=r=>key([r.candidateId,r.ruleId,r.witnessId,r.kind,r.state,r.conditions,r.source,r.threat??null]);
// Exact equal values share storage, not authority. Paths are generated here,
// never accepted from a caller. All source envelopes are same-request trusted data.
export function selectComprehensiveTopicEvidence(result,options={}){
 const {policy,topic,patternIds,cycleModules,frameIndices}=options;
 if(result?.version!==COMPREHENSIVE_CHART_VERSION||policy!==COMPREHENSIVE_TOPIC_VERSION||!comprehensiveTopics.includes(topic)||
 (patternIds!==undefined&&(topic!=='classical'||!Array.isArray(patternIds)||!patternIds.length||new Set(patternIds).size!==patternIds.length||patternIds.some(id=>typeof id!=='string')))||
 (cycleModules!==undefined&&(topic!=='cycles'||!Array.isArray(cycleModules)||!cycleModules.length||new Set(cycleModules).size!==cycleModules.length||cycleModules.some(id=>!cycleNames.includes(id))))||
 (frameIndices!==undefined&&topic!=='temporal'&&!domainTopics.includes(topic)))throw bad();
 const {unified,cycles,classicalPatterns}=result.modules;
 const restricted=result.status==='restricted'||unified.natal.packet.status==='restricted';
 const custom=['classical','cycles','shinsal'].includes(topic);
 const values=[],references=[],valueIndex=new Map(),pathIndex=new Map(),links=[];
 const add=(source,path,kind,value,reasons=[])=>{
  if(value===null||value===undefined)return null;
  const pk=key([source,path]);if(pathIndex.has(pk))return pathIndex.get(pk);
  const vk=key(value);if(!valueIndex.has(vk)){valueIndex.set(vk,values.length);values.push(structuredClone(value));}
  const id='C'+(references.length+1);
  references.push({id,source,path,kind,valueIndex:valueIndex.get(vk),reasons:[...reasons]});pathIndex.set(pk,id);return id;
 };
 const addAt=(source,root,path,kind,reasons)=>add(source,path,kind,read(root,path),reasons);
 const addLink=(kind,ids,detail={})=>{if(new Set(ids).size>1&&ids.every(Boolean))links.push({kind,evidenceIds:[...new Set(ids)],independentEvidence:false,...detail});};
 addAt('comprehensive',result,['status'],'limitation',['scope']);
 addAt('comprehensive',result,['limitations'],'limitation',['scope']);
 addAt('comprehensive',result,['moduleStatuses'],'limitation',['scope']);
 let expanded=null,selectedRows=[],selectedPatternIds=[],selectedCycles=[];
 if(topic==='classical'){
  expanded=expandClassicalPatterns(classicalPatterns);
  const available=new Set(expanded.patterns.map(r=>r.id));
  if(patternIds?.some(id=>!available.has(id)))throw bad();
  // Linked endpoints remain together; explicit negatives only if requested.
  const wanted=new Set(patternIds??expanded.patterns.filter(r=>r.status!=='not-matched').map(r=>r.id));
  let changed=true;while(changed){changed=false;for(const l of expanded.links)if(l.patternIds.some(id=>wanted.has(id)))for(const id of l.patternIds)if(available.has(id)&&!wanted.has(id)){wanted.add(id);changed=true;}}
  selectedRows=expanded.patterns.filter(r=>wanted.has(r.id));selectedPatternIds=selectedRows.map(r=>r.id);
 }
 const coreIndex=createUnifiedEvidenceIndex(unified);
 let coreSelection=null;
 if(!custom){
  coreSelection=selectUnifiedTopicEvidence(unified,{policy:UNIFIED_TOPIC_VERSION,topic,frameIndices});
  for(const r of coreSelection.evidence)add('unified',r.path,r.kind,r.value,r.reasons);
 }else{
  // Native judgment and limits accompany every symbolic reading. For
  // functional classical motifs retain the full native pattern closure.
  if(!restricted&&selectedRows.some(r=>r.family==='functional'&&r.status==='native-route-linked')){
   coreSelection=selectUnifiedTopicEvidence(unified,{policy:UNIFIED_TOPIC_VERSION,topic:'pattern'});
   for(const r of coreSelection.evidence)add('unified',r.path,r.kind,r.value,r.reasons);
  }else for(const r of coreIndex.references)if(r.kind==='limitation'&&r.frameIndex===undefined&&r.path[0]!=='temporal'||r.kind==='judgment'&&!restricted||same(r.path,['chart','pillars']))
   addAt('unified',unified,r.path,r.kind,['native-context']);
 }
 if(!restricted){
  if(topic==='overview'){
   addAt('cycles',cycles,['statuses'],'limitation',['coverage']);
   addAt('classical',classicalPatterns,['summary'],'structural',['coverage-not-formation']);
  }
  if(topic==='classical'){
   addAt('classical',expanded,['summary'],'structural',['catalog-coverage']);
   addAt('classical',expanded,['limitations'],'limitation',['scope']);
   addAt('classical',expanded,['nativeScope'],'limitation',['scope']);
   const rowIds=new Map();
   for(const row of selectedRows){
    const i=expanded.patterns.indexOf(row),path=['patterns',i];
    const rid=addAt('classical-expanded',expanded,path,'symbolic',['source-scoped-pattern']);
    rowIds.set(row.id,rid);
    if(row.family!=='functional')continue;
    const ids=new Set(row.analysis.roleInventory.flatMap(r=>r.actorIds));
    for(const [j,a] of expanded.actors.entries())if(ids.has(a.id))addAt('classical-expanded',expanded,['actors',j],'structural',['pattern-participant']);
    for(const w of row.analysis.witnesses)for(const ref of w.routeRefs){
     const routes=unified.natal.packet.routes;
     const matches=routes.map((r,i)=>({r,i})).filter(({r})=>routeIdentity(r)===routeIdentity(ref));
     if(matches.length!==1)continue;
     const native=addAt('unified',unified,['natal','packet','routes',matches[0].i],'structural',['exact-native-route']);
     addLink('exact-native-route',[rid,native],{patternId:row.id,routeId:matches[0].r.id});
    }
   }
   for(const l of expanded.links)if(l.patternIds.every(id=>rowIds.has(id)))addLink(l.kind,l.patternIds.map(id=>rowIds.get(id)),{patternIds:l.patternIds,...(l.routeKey?{routeKey:l.routeKey}:{})});
  }
  if(topic==='cycles'||topic==='shinsal'){
   selectedCycles=topic==='shinsal'?['shinsal']:cycleModules??cycleNames;
   addAt('cycles',cycles,['statuses'],'limitation',['coverage']);
   addAt('cycles',cycles,['limitations'],'limitation',['scope']);
   for(const name of selectedCycles){
    const m=cycles.modules[name];
    if(m===null)continue;
    if(name==='shinsal'){
     const root=['modules',name];
     const usedRules=new Set(m.observations.map(o=>o.ruleKey));
     const usedSources=new Set(m.rules.filter(r=>usedRules.has(r.key)).flatMap(r=>[...r.sourceIds,...r.variantIds]));
     for(const k of ['status','limitations','observedPositions','missingPositions','voidBranches'])addAt('cycles',cycles,[...root,k],'limitation',['scope']);
     for(const [field,filter] of [['observations',()=>true],['targetGroups',()=>true],['rules',r=>usedRules.has(r.key)],['sources',r=>usedSources.has(r.id)]]){
      for(const [i,row] of m[field].entries())if(filter(row)){
       const id=addAt('cycles',cycles,[...root,field,i],'symbolic',['observed-star-closure']);
       const native=unified.natal.packet.auxiliary?.shinsal?.[field]??[];
       const j=native.findIndex(v=>same(v,row));
       if(j>=0){const other=addAt('unified',unified,['natal','packet','auxiliary','shinsal',field,j],'symbolic',['exact-shared-value']);addLink('exact-shared-observation',[id,other]);}
      }
     }
    }else if(name==='lifeStages'){
     const id=addAt('cycles',cycles,['modules',name],'symbolic',['cycle-context']);
     const native=unified.natal.packet.auxiliary?.lifeStages;
     if(same(native,m)){const other=addAt('unified',unified,['natal','packet','auxiliary','lifeStages'],'symbolic',['exact-shared-value']);addLink('exact-shared-observation',[id,other]);}
    }else addAt('cycles',cycles,['modules',name],'symbolic',['cycle-context']);
   }
   // Keep relevant derived links only. Natal links are whole rows with
   // several module namespaces, so include only when all cycle modules chosen.
   if(selectedCycles.length===cycleNames.length)addAt('cycles',cycles,['natalLinks'],'symbolic',['shared-natal-context']);
   for(const [i,l] of cycles.derivedLinks.entries())if(selectedCycles.includes(l.path[0]))addAt('cycles',cycles,['derivedLinks',i],'symbolic',['derived-context']);
  }
 }
 return {version:COMPREHENSIVE_TOPIC_VERSION,sourceVersion:COMPREHENSIVE_CHART_VERSION,topic,status:restricted?'restricted':result.status,
  judgmentStatus:unified.natal.packet.status,frameIndices:coreSelection?.frameIndices??[],
  coverage:{patternIds:restricted?[]:selectedPatternIds,cycleModules:restricted?[]:selectedCycles,candidateIds:coreSelection?.candidateIds??[],topicRouteIds:coreSelection?.topicRouteIds??[],referenceCount:references.length,valueCount:values.length},
  references,values,links,selectionAuthority:false,semanticValidation:false,actualOutcome:null,
  limitations:['topic-packet-not-complete-analysis','omission-not-negative-evidence','exact-value-interning-not-independent-confirmation','same-request-ids-not-portable','native-states-not-effective-action','source-paths-audit-only','no-semantic-or-prediction-validation']};
}
export function resolveComprehensiveTopicEvidence(packet,id){
 if(packet?.version!==COMPREHENSIVE_TOPIC_VERSION||!Array.isArray(packet.references)||!Array.isArray(packet.values)||typeof id!=='string')throw bad();
 const r=packet.references.find(r=>r.id===id);if(!r)return null;
 if(!Number.isInteger(r.valueIndex)||r.valueIndex<0||r.valueIndex>=packet.values.length)throw bad();
 return structuredClone(packet.values[r.valueIndex]);
}
