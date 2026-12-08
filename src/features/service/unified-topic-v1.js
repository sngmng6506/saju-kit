import {SajuError} from '../../core/error.js';
import {UNIFIED_EXPLANATION_VERSION} from './unified-explanation-v1.js';
import {createUnifiedEvidenceIndex} from './unified-evidence-v1.js';
export const UNIFIED_TOPIC_VERSION='unified-topic-v1-preview';
export const unifiedExplanationTopics=Object.freeze(['overview','pattern','useful','wealth','career','social','relationships','disposition','learning','perspectives','temporal']);
const domainTopics=new Set(['wealth','career','social','relationships','disposition','learning']);
const bad=()=>new SajuError('unified-topic-input','해설 주제와 통합 결과를 확인해 주세요.');
const key=p=>JSON.stringify(p);
const read=(o,p)=>p.reduce((v,k)=>v[k],o);
// Candidate-wide closure deliberately retains competing plans and adverse
// witnesses. Topic selection is editorial, not a new useful-god judgment.
export function selectUnifiedTopicEvidence(result,{policy,topic,frameIndices}={}){
 if(result?.version!==UNIFIED_EXPLANATION_VERSION||policy!==UNIFIED_TOPIC_VERSION||!unifiedExplanationTopics.includes(topic))throw bad();
 const frames=result.temporal?.frames??[];
 if(frameIndices!==undefined&&(!Array.isArray(frameIndices)||!frameIndices.length||new Set(frameIndices).size!==frameIndices.length||frameIndices.some(i=>!Number.isInteger(i)||i<0||i>=frames.length)))throw bad();
 const selectedFrames=new Set(frameIndices??frames.map((_,i)=>i));
 const index=createUnifiedEvidenceIndex(result),packet=result.natal.packet;
 const selected=new Set(),reasons=new Map(),paths=new Map(index.references.map(r=>[key(r.path),r]));
 const include=(r,reason)=>{if(!r)return;selected.add(r.id);if(!reasons.has(r.id))reasons.set(r.id,new Set());reasons.get(r.id).add(reason);};
 const path=(p,reason)=>include(paths.get(key(p)),reason);
 const n=['natal','packet'];
 const candidates=new Set(),seeds=new Set();
 const domain=domainTopics.has(topic);
 const addRoute=r=>{seeds.add(r.routeId);candidates.add(r.candidateId);};
 if(domain)for(const c of result.natal.domainContext.candidates)for(const r of c.routes)if(r.domains.includes(topic))addRoute(r);
 // Native temporal routes can introduce a topic absent from natal routes.
 if(domain)for(const i of selectedFrames)for(const row of frames[i].temporalContext.rows)if(row.domains.includes(topic))candidates.add(row.evidence.candidateId);
 const scoped=topic==='temporal'||domain;
 const relevantFrame=i=>selectedFrames.has(i);
 const relevantTransition=r=>selectedFrames.has(r.fromIndex)&&selectedFrames.has(r.toIndex);
 for(const r of index.references){
  const p=r.path;
  if(r.kind==='limitation'){if(r.frameIndex===undefined||(scoped&&relevantFrame(r.frameIndex)))include(r,'limitation');continue;}
  if(key(p)===key(['chart','pillars'])){include(r,'chart');continue;}
  if(packet.status==='restricted')continue;
  if(r.kind==='judgment'){include(r,'native-judgment');continue;}
  if(p[0]==='chart'){include(r,'structure');continue;}
  if(p[0]==='natal'){
   if(p[1]==='packet'&&['priority','methodReview','special','alternatives'].includes(p[2])){include(r,'native-conditions');continue;}
   if(topic==='overview'){include(r,'overview');continue;}
   if(p[1]==='packet'&&p[2]==='auxiliary'&&['disposition','relationships','perspectives'].includes(topic)){include(r,'symbolic-context');continue;}
   if(['reference','routeContext','functionalContext','synthesis'].includes(p[1])){
    if(topic==='perspectives'||topic==='disposition')include(r,'perspective-context');
    continue;
   }
   if(p[1]==='packet'&&p[2]==='domains'){if(domain)include(r,'editorial-domain-context');continue;}
   const value=read(result,p);
   if(domain){
    if(candidates.has(value?.candidateId))include(r,seeds.has(value?.id)?'topic-route':'candidate-closure');
   }else if(['pattern','useful','temporal','perspectives'].includes(topic))include(r,'native-context');
  }
  if(p[0]==='temporal'&&scoped){
   if(r.scope==='shared-temporal'){if(selectedFrames.size)include(r,'shared-temporal');continue;}
   if(r.scope==='transition'){if(relevantTransition(r))include(r,'sampled-transition');continue;}
   if(r.frameIndex===undefined||!relevantFrame(r.frameIndex))continue;
   if(p[3]==='target'){include(r,'target');continue;}
   // All rows for selected candidates, not just favorable topic witnesses.
   if(p[3]==='temporalContext'||p[3]==='rescues'||p[3]==='features'){
    const v=read(result,p),c=v.candidateId??v.evidence?.candidateId;
    if(!domain||candidates.has(c))include(r,'temporal-candidate-closure');
   }else include(r,'frame-context');
  }
 }
 // Conditions and recovery links carry route IDs, not candidate IDs.
 const routeIds=new Set(packet.routes.filter(r=>candidates.has(r.candidateId)).map(r=>r.id));
 if(domain&&packet.status!=='restricted'){
  for(const [i,c] of packet.conditions.entries())if(routeIds.has(c.routeId))path([...n,'conditions',i],'candidate-condition');
  for(const [i,c] of packet.recoveryLinks.entries())if(routeIds.has(c.recoveryId)||routeIds.has(c.threatId))path([...n,'recoveryLinks',i],'candidate-recovery');
  // Participants in every retained route, including adverse alternatives.
  const actors=new Set(packet.routes.filter(r=>routeIds.has(r.id)).flatMap(r=>Object.values(r.participants??{}).map(a=>a?.id).filter(Boolean)));
  for(const [i,a] of packet.actors.entries())if(actors.has(a.id??a.actorId??a.occurrenceId))path([...n,'actors',i],'route-participant');
 }
 // Whole transition objects carry global feature IDs. Keep their exact
 // endpoint witnesses even if a domain seed does not cover that candidate.
 for(const r of index.references.filter(r=>selected.has(r.id)&&r.scope==='transition')){
  const t=read(result,r.path);
  for(const i of [t.fromIndex,t.toIndex]){
   const f=frames[i],prefix=['temporal','frames',i];
   const ids=new Set([...t.appeared,...t.disappeared,...t.retained,...t.modified]);
   const rescueIds=new Set([...t.rescues.appeared,...t.rescues.disappeared,...t.rescues.retained,...t.rescues.modified]);
   for(const [j,x] of f.rescues.entries())if(rescueIds.has(x.id)){
    path([...prefix,'rescues',j],'transition-rescue-witness');
    ids.add(x.rescueId);if(x.threat?.kind==='temporal')ids.add(x.threat.id);
   }
   for(const [j,x] of f.features.entries())if(ids.has(x.id)){
    path([...prefix,'features',j],'transition-feature-witness');
    path([...prefix,'temporalContext','rows',x.rowIndex],'transition-row-witness');
   }
  }
 }
 const evidence=index.references.filter(r=>selected.has(r.id)).map(r=>({...r,reasons:[...reasons.get(r.id)],value:structuredClone(read(result,r.path))}));
 return {version:UNIFIED_TOPIC_VERSION,sourceVersion:UNIFIED_EXPLANATION_VERSION,topic,status:packet.status,frameIndices:scoped?[...selectedFrames].sort((a,b)=>a-b):[],candidateIds:[...candidates],topicRouteIds:[...seeds],evidence,selectionAuthority:false,semanticValidation:false,limitations:['editorial-topic-selection-not-new-judgment','candidate-wide-closure-not-global-exhaustiveness','omitted-evidence-not-absence','same-request-reference-ids','frame-selection-is-sampled-not-continuous','no-semantic-validation']};
}
