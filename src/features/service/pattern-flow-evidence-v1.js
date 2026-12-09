import {analyzePatternTransitConditions,PATTERN_TRANSIT_CONDITIONS_VERSION} from './pattern-transit-conditions-v1.js';
import {analyzeFlowTransit,FLOW_TRANSIT_VERSION} from './flow-transit-v1.js';
import {FLOW_ORIENTATION_CONVENTION} from './flow-orientation-v1.js';
import {SajuError} from '../../core/error.js';
export const PATTERN_FLOW_EVIDENCE_VERSION='pattern-flow-evidence-v1-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)];
export function analyzePatternFlowEvidence(input){
 if(!input||input.policy!==PATTERN_FLOW_EVIDENCE_VERSION||input.convention!==FLOW_ORIENTATION_CONVENTION||input.target!==undefined)throw new SajuError('pattern-flow-evidence-input','격국 유통 연계 정책과 관례를 확인해 주세요.');
 const pattern=analyzePatternTransitConditions({...input,policy:PATTERN_TRANSIT_CONDITIONS_VERSION});
 return projectPatternFlowEvidence(input,pattern);
}
// Internal request-local composition; not a public package entrypoint.
export function projectPatternFlowEvidence(input,pattern){
 const flow=analyzeFlowTransit({...input,policy:FLOW_TRANSIT_VERSION});
 if(pattern.status!==flow.status||pattern.completeHour!==flow.completeHour||key(pattern.transitLayers)!==key(flow.transitLayers)||pattern.frames.length!==flow.frames.length)throw Error('pattern flow scope mismatch');
 const native=flow.base.base.base.base.base;
 const frames=pattern.frames.map((p,i)=>{
 const f=flow.frames[i];
 if(key(p.target)!==key(f.target)||key(p.missingLayers)!==key(f.missingLayers)||key(p.layers.filter(l=>l.pillar).map(l=>l.id))!==key(f.availableLayers))throw Error('pattern flow frame mismatch');
 const out={index:i,target:p.target,status:p.status,links:[],actualImpact:null};
 if(pattern.status==='restricted'||p.status==='unavailable')return out;
 const nodes=[...native.flow.nodes,...f.transitNodes],byNode=new Map(nodes.map(n=>[n.id,n]));
 const actorNode=new Map();
 const bind=(id,nodeId)=>{
 if(actorNode.has(id))throw Error('pattern flow duplicate actor');
 if(!byNode.has(nodeId))throw Error('pattern flow unknown node');
 actorNode.set(id,nodeId);
 };
 // Natal graph nodes carry slots; the literal occurrence-to-node mapping
 // belongs to the native occurrence evidence, not to graph nodes.
 for(const o of native.occurrences)bind(o.id,o.nodeId);
 for(const n of f.transitNodes)for(const id of n.actorIds)bind(id,n.id);
 for(const a of [...pattern.natalActors,...p.arrivals]){
 const n=byNode.get(actorNode.get(a.id));
 if(!n||n.element!==a.element)throw Error('pattern flow actor mismatch');
 }
 const edges=[...native.flow.edges,...f.edges],edgeByTriple=new Map(edges.map(e=>[key([e.from,e.to,e.type]),e]));
 const pathsByEdge=new Map();
 for(const path of f.newPaths)for(const id of path.edgeIds){if(!pathsByEdge.has(id))pathsByEdge.set(id,[]);pathsByEdge.get(id).push(path.id);}
 const remediesByPressure=new Map();
 for(const remedy of f.remedies){if(!remediesByPressure.has(remedy.pressureEdgeId))remediesByPressure.set(remedy.pressureEdgeId,[]);remediesByPressure.get(remedy.pressureEdgeId).push(remedy);}
 const project=e=>{
 const from=actorNode.get(e.from),to=actorNode.get(e.to),graph=edgeByTriple.get(key([from,to,e.kind]));
 return {fromActorId:e.from,toActorId:e.to,kind:e.kind,fromNodeId:from,toNodeId:to,graphEdgeId:graph?.id??null,scope:graph?'shared-graph-relation':'no-graph-counterpart',actualEffect:null};
 };
 for(const c of p.candidates)for(const rule of c.rules)for(const w of rule.witnesses){
 if(w.scope!=='arrival-assisted')continue;
 const edgeRefs=w.edges.map(project);
 const pathIds=unique(edgeRefs.filter(e=>e.kind==='generate'&&e.graphEdgeId).flatMap(e=>pathsByEdge.get(e.graphEdgeId)??[]));
 let remedyRefs=[];
 if(rule.kind==='rescue'){
 const threat=c.rules.find(q=>q.ruleId===rule.threatRuleId).witnesses.find(t=>t.id===w.threatWitnessId);
 const helper=w.roles.helper;
 if(helper){
 const pressureEdges=threat.edges.filter(e=>e.kind==='control').map(project).filter(e=>e.graphEdgeId);
 const rescueEdgeIds=new Set(edgeRefs.map(e=>e.graphEdgeId).filter(Boolean));
 remedyRefs=pressureEdges.flatMap(e=>(remediesByPressure.get(e.graphEdgeId)??[]).filter(a=>a.helperNodeId===actorNode.get(helper)&&a.edgeIds.every(id=>id===e.graphEdgeId||rescueEdgeIds.has(id))).map(a=>({remedyId:a.id,pressureEdgeId:e.graphEdgeId,helperActorId:helper,helperNodeId:a.helperNodeId,kind:a.kind,scope:'same-graph-pressure-and-helper',actualRecovery:null})));
 }
 }
 out.links.push({id:key([c.candidateId,rule.ruleId,w.id]),candidateId:c.candidateId,ruleId:rule.ruleId,kind:rule.kind,witnessId:w.id,threatWitnessId:w.threatWitnessId,actorIds:unique(Object.values(w.roles)),edgeRefs,pathIds,remedyRefs,requiredTransitLayers:w.requiredTransitLayers,independentEvidence:false,actualEffect:null});
 }
 return out;
 });
 return {version:PATTERN_FLOW_EVIDENCE_VERSION,convention:flow.convention,status:pattern.status,completeHour:pattern.completeHour,pattern,flow,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['arrival-assisted-pattern-witnesses-only','shared-graph-relation-not-literal-effective-edge','path-ids-share-an-edge-not-entire-route','remedy-match-same-pressure-helper-and-edges','combine-and-same-slot-may-have-no-graph-counterpart','no-independent-confirmation','no-useful-element-selection-or-event-prediction']};
}
