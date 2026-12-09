import {analyzePatternTransitConditions,PATTERN_TRANSIT_CONDITIONS_VERSION} from './pattern-transit-conditions-v1.js';
import {analyzeBodyUseTimeline,BODY_USE_TIMELINE_VERSION} from './body-use-timeline-v1.js';
import {BODY_USE_CONVENTION} from './body-use-v1.js';
import {minimalLayerSets} from '../reference/reference-transit-joint-v1.js';
import {SajuError} from '../../core/error.js';
export const PATTERN_BODY_USE_EVIDENCE_VERSION='pattern-body-use-evidence-v1-preview';
const key=JSON.stringify;
export function analyzePatternBodyUseEvidence(input){
 if(!input||input.policy!==PATTERN_BODY_USE_EVIDENCE_VERSION||input.convention!==BODY_USE_CONVENTION||input.target!==undefined)throw new SajuError('pattern-body-use-evidence-input','격국 체용 연계 정책과 관례를 확인해 주세요.');
 const pattern=analyzePatternTransitConditions({...input,policy:PATTERN_TRANSIT_CONDITIONS_VERSION});
 return projectPatternBodyUseEvidence(input,pattern);
}
// Internal request-local composition; not a public package entrypoint.
export function projectPatternBodyUseEvidence(input,pattern){
 const bodyUse=analyzeBodyUseTimeline({...input,policy:BODY_USE_TIMELINE_VERSION,transitLayers:pattern.transitLayers});
 if(pattern.completeHour!==bodyUse.completeHour||key(pattern.transitLayers)!==key(bodyUse.transitLayers)||pattern.frames.length!==bodyUse.frames.length)throw Error('pattern body-use scope mismatch');
 const frames=pattern.frames.map((p,i)=>{
 const f=bodyUse.frames[i];
 if(key(p.target)!==key(f.target)||key(p.missingLayers)!==key(f.missingLayers)||key(p.layers.filter(l=>l.pillar).map(l=>l.id))!==key(f.availableLayers))throw Error('pattern body-use frame mismatch');
 const out={index:i,target:p.target,status:p.status,bodyUseStatus:f.status,links:[],actualImpact:null};
 if(pattern.status==='restricted'||p.status==='unavailable')return out;
 // Same actor ID and literal stem, not the same element or a role label.
 const natalActors=new Map(bodyUse.natal.body.actors.map(a=>[a.id,a]));
 const incoming=new Map(f.arrivals.map(a=>[a.id,a]));
 for(const a of pattern.natalActors){const b=natalActors.get(a.id);if(!b||a.stem!==b.stem||a.position!==b.position||a.layer!==b.layer||a.tenGod!==b.tenGod)throw Error('pattern body-use natal actor mismatch');}
 for(const a of p.arrivals){const b=incoming.get(a.id);if(!b||a.stem!==b.stem||a.transitLayer!==b.transitLayer||a.layer!==b.layer||a.tenGod!==b.canonicalTenGod)throw Error('pattern body-use transit actor mismatch');}
 const nodes=[...bodyUse.natalGraph.nodes,...f.transitNodes],actorNode=new Map(nodes.flatMap(n=>n.actorIds.map(id=>[id,n.id])));
 const edges=[...bodyUse.natalGraph.edges,...f.newEdges],byTriple=new Map(edges.map(e=>[key([e.from,e.to,e.type]),e]));
 const graphEdge=e=>byTriple.get(key([actorNode.get(e.from),actorNode.get(e.to),e.kind]))?.id??null;
 const scenarios=bodyUse.natal.contexts.flatMap(c=>c.scenarios.map(s=>({contextId:c.id,scenarioId:s.id,bodyIds:new Set(s.bodyActorIds),useIds:new Set(s.useActorIds)})));
 const paths=new Map();
 for(const a of f.newPaths){const k=key([a.threat,a.target,a.helper]);if(!paths.has(k))paths.set(k,[]);paths.get(k).push(a);}
 for(const c of p.candidates)for(const q of c.rules)for(const w of q.witnesses){
 if(w.scope!=='arrival-assisted')continue;
 const roles=Object.entries(w.roles).map(([patternRole,actorId])=>({patternRole,actorId}));
 const scenarioRefs=scenarios.flatMap(s=>{
 const matchedRoles=roles.flatMap(r=>[...(s.bodyIds.has(r.actorId)?[{...r,bodyUseRole:'body'}]:[]),...(s.useIds.has(r.actorId)?[{...r,bodyUseRole:'use'}]:[])]);
 return matchedRoles.length?[{contextId:s.contextId,scenarioId:s.scenarioId,matchedRoles,scope:'shared-actor-not-role-equivalence',actualApplicability:null}]:[];
 });
 const arrivalRefs=f.contexts.flatMap(ctx=>(ctx.transitUse?.candidates??[]).flatMap(a=>roles.filter(r=>r.actorId===a.arrivalId).map(r=>({...r,contextId:ctx.contextId,conditionalRole:a.conditionalRole,matchesNativeFavorableHint:a.matchesNativeFavorableHint,actualUse:null}))));
 const edgeIds=new Set(w.edges.map(graphEdge).filter(Boolean));
 const remedyRefs=[];
 if(q.kind==='rescue'&&w.roles.helper){
 const threat=c.rules.find(t=>t.ruleId===q.threatRuleId).witnesses.find(t=>t.id===w.threatWitnessId);
 for(const e of threat.edges.filter(e=>e.kind==='control')){
 const pressureEdgeId=graphEdge(e);if(!pressureEdgeId)continue;
 const helperActorId=w.roles.helper,helperNodeId=actorNode.get(helperActorId);
 for(const a of paths.get(key([actorNode.get(e.from),actorNode.get(e.to),helperNodeId]))??[]){
 if(!a.edgeIds.includes(pressureEdgeId)||!a.edgeIds.every(id=>id===pressureEdgeId||edgeIds.has(id)))continue;
 remedyRefs.push({pathId:a.id,pressureEdgeId,helperActorId,helperNodeId,kind:a.kind,minimalLayerSets:minimalLayerSets([[...w.requiredTransitLayers,...a.requiredTransitLayers]]),scope:'same-graph-pressure-and-helper',actualRecovery:null});
 }
 }
 }
 out.links.push({id:key([c.candidateId,q.ruleId,w.id]),candidateId:c.candidateId,ruleId:q.ruleId,kind:q.kind,witnessId:w.id,threatWitnessId:w.threatWitnessId,requiredTransitLayers:w.requiredTransitLayers,scenarioRefs,arrivalRefs,remedyRefs,independentEvidence:false,actualEffect:null});
 }
 return out;
 });
 return {version:PATTERN_BODY_USE_EVIDENCE_VERSION,convention:BODY_USE_CONVENTION,status:pattern.status==='restricted'?'restricted':pattern.status==='partial'||bodyUse.status==='partial'?'partial':'diagnostic',completeHour:pattern.completeHour,pattern,bodyUse,frames,selectionAuthority:false,selectedUse:null,actualOutcome:null,limitations:['arrival-assisted-pattern-witnesses-only','shared-actor-not-role-equivalence','scenario-membership-not-applicability','graph-remedy-not-effective-recovery','native-favorable-hint-not-selected-use','unmatched-path-not-negative-evidence','no-independent-confirmation-or-event-prediction']};
}
