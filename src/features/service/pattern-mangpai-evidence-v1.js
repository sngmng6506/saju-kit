import {analyzePatternTransitConditions,PATTERN_TRANSIT_CONDITIONS_VERSION} from './pattern-transit-conditions-v1.js';
import {analyzeMangpaiTimeline,MANGPAI_TIMELINE_VERSION} from './mangpai-timeline-v1.js';
import {MANGPAI_CONVENTION} from './mangpai-foundation-v1.js';
import {minimalLayerSets} from '../reference/reference-transit-joint-v1.js';
import {SajuError} from '../../core/error.js';

export const PATTERN_MANGPAI_EVIDENCE_VERSION='pattern-mangpai-evidence-v1-preview';
const key=JSON.stringify;
export function analyzePatternMangpaiEvidence(input){
 if(!input||input.policy!==PATTERN_MANGPAI_EVIDENCE_VERSION||input.convention!==MANGPAI_CONVENTION||!['day-only','day-hour'].includes(input.partition)||input.target!==undefined)throw new SajuError('pattern-mangpai-evidence-input','격국 맹파 연계 정책, 관례와 주객 배속을 확인해 주세요.');
 const pattern=analyzePatternTransitConditions({...input,policy:PATTERN_TRANSIT_CONDITIONS_VERSION});
 return projectPatternMangpaiEvidence(input,pattern);
}
// Internal request-local composition; not a public package entrypoint.
export function projectPatternMangpaiEvidence(input,pattern){
 const mangpai=analyzeMangpaiTimeline({...input,policy:MANGPAI_TIMELINE_VERSION,transitLayers:pattern.transitLayers});
 if(pattern.completeHour!==mangpai.completeHour||key(pattern.transitLayers)!==key(mangpai.transitLayers)||pattern.frames.length!==mangpai.frames.length||(pattern.status==='restricted')!==(mangpai.status==='restricted'))throw Error('pattern mangpai scope mismatch');
 const foundation=mangpai.natal.grounding.work.foundation;
 const frames=pattern.frames.map((p,i)=>{
 const f=mangpai.frames[i];
 const out={index:i,target:p.target,status:p.status,mangpaiStatus:f.status,links:[],actualImpact:null};
 if(key(p.target)!==key(f.target))throw Error('pattern mangpai target mismatch');
 if(pattern.status==='restricted'||p.status==='unavailable')return out;
 if(key(p.missingLayers)!==key(f.missingLayers)||key(p.layers.filter(l=>l.pillar).map(l=>l.id))!==key(f.availableLayers))throw Error('pattern mangpai layer mismatch');
 const native=new Map(foundation.actors.map(a=>[a.id,a])),incoming=new Map(f.arrivals.map(a=>[a.id,a]));
 const groups=foundation.policy.roleGroups,roleOptions=a=>groups.body.includes(a.canonicalTenGod)?['body']:groups.use.includes(a.canonicalTenGod)?['use']:['body','use'];
 const rolesByActor=new Map();
 for(const a of pattern.natalActors){
 const b=native.get(a.id);
 if(!b||a.stem!==b.stem||a.position!==b.position||a.layer!==b.layer||a.tenGod!==b.tenGod)throw Error('pattern mangpai natal actor mismatch');
 rolesByActor.set(a.id,{domain:b.domain,roleOptions:b.roleOptions});
 }
 for(const a of p.arrivals){
 const b=incoming.get(a.id);
 if(!b||a.stem!==b.stem||a.transitLayer!==b.transitLayer||a.layer!==b.layer||a.tenGod!==b.canonicalTenGod)throw Error('pattern mangpai transit actor mismatch');
 rolesByActor.set(a.id,{domain:'external-transit',roleOptions:roleOptions(b)});
 }
 // Work candidates carry exact actor tuples even when several actors share a node.
 const byEdge=new Map();
 for(const a of f.workCandidates){const k=key([a.bodyActorId,a.useActorId,a.kind]);if(!byEdge.has(k))byEdge.set(k,[]);byEdge.get(k).push(a);}
 const project=(w,edges)=>edges.flatMap(e=>(byEdge.get(key([e.from,e.to,e.kind]))??[]).map(a=>({
 workId:a.id,graphEdgeId:a.edgeId,fromActorId:e.from,toActorId:e.to,kind:a.kind,
 minimalLayerSets:minimalLayerSets([[...w.requiredTransitLayers,...a.requiredTransitLayers]]),
 scope:'same-directed-actor-tuple',actualWork:null
 })));
 for(const c of p.candidates)for(const q of c.rules)for(const w of q.witnesses){
 if(w.scope!=='arrival-assisted')continue;
 const roleRefs=Object.entries(w.roles).map(([patternRole,actorId])=>({patternRole,actorId,...rolesByActor.get(actorId),actualRole:null}));
 const workRefs=project(w,w.edges);
 let rescueReview=null;
 if(q.kind==='rescue'&&w.roles.helper){
 const threat=c.rules.find(t=>t.ruleId===q.threatRuleId).witnesses.find(t=>t.id===w.threatWitnessId);
 const helperActorId=w.roles.helper;
 rescueReview={threatWitnessId:threat.id,helperActorId,
 threatWorkRefs:project(w,threat.edges.filter(e=>e.kind==='control')),
 helperWorkRefs:workRefs.filter(a=>a.fromActorId===helperActorId||a.toActorId===helperActorId),
 actualRecovery:null};
 }
 out.links.push({id:key([c.candidateId,q.ruleId,w.id]),candidateId:c.candidateId,ruleId:q.ruleId,kind:q.kind,witnessId:w.id,threatWitnessId:w.threatWitnessId,requiredTransitLayers:w.requiredTransitLayers,roleRefs,workRefs,rescueReview,independentEvidence:false,actualEffect:null});
 }
 return out;
 });
 return {version:PATTERN_MANGPAI_EVIDENCE_VERSION,convention:MANGPAI_CONVENTION,partition:input.partition,status:pattern.status==='restricted'?'restricted':pattern.status==='partial'||mangpai.status==='partial'?'partial':'diagnostic',completeHour:pattern.completeHour,pattern,mangpai,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['arrival-assisted-pattern-witnesses-only','same-actor-not-role-equivalence','external-transit-not-natal-host-guest','exact-directed-tuple-not-effective-work','temporal-generate-control-candidates-only','helper-contact-not-effective-rescue','unmatched-work-not-negative-evidence','no-global-role-selection-or-event-prediction']};
}
