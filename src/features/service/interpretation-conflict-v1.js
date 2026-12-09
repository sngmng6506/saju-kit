import {analyzePatternTransitConditions,PATTERN_TRANSIT_CONDITIONS_VERSION} from './pattern-transit-conditions-v1.js';
import {analyzeStrengthUsefulEvidence,STRENGTH_USEFUL_EVIDENCE_VERSION} from './strength-useful-evidence-v1.js';
import {minimalLayerSets} from '../reference/reference-transit-joint-v1.js';
import {SajuError} from '../../core/error.js';
export const INTERPRETATION_CONFLICT_VERSION='interpretation-conflict-v1-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)];
export function analyzeInterpretationConflicts(input){
 if(!input||input.policy!==INTERPRETATION_CONFLICT_VERSION||input.target!==undefined)throw new SajuError('interpretation-conflict-input','해석 상충 정책과 시점 입력을 확인해 주세요.');
 const pattern=analyzePatternTransitConditions({...input,policy:PATTERN_TRANSIT_CONDITIONS_VERSION});
 const strengthUseful=analyzeStrengthUsefulEvidence({birth:input.birth,birthBasis:input.birthBasis,policy:STRENGTH_USEFUL_EVIDENCE_VERSION});
 if(pattern.completeHour!==strengthUseful.completeHour||(pattern.status==='restricted')!==(strengthUseful.status==='restricted'))throw Error('interpretation conflict scope mismatch');
 const climate=strengthUseful.authority.sourceReview;
 const requirements=new Map((climate.climate.requirementContext?.requirements??[]).map(r=>[r.stem,r]));
 const sourceByStem=new Map();
 for(const c of climate.candidates)for(const stem of unique(c.stems)){
 if(!sourceByStem.has(stem))sourceByStem.set(stem,[]);
 sourceByStem.get(stem).push(c.id);
 }
 const frames=pattern.frames.map((p,index)=>{
 const out={index,target:p.target,status:p.status,candidates:[],actualConflict:null};
 if(pattern.status==='restricted'||p.status==='unavailable')return out;
 const actors=new Map([...pattern.natalActors,...p.arrivals].map(a=>[a.id,a]));
 const actor=id=>{const a=actors.get(id);if(!a)throw Error('interpretation conflict unknown actor');return a;};
 out.candidates=p.candidates.map(c=>{
 const balanceRefs=[],climateContacts=[],roles=new Map();
 const addRole=(id,role,ref)=>{
 if(!roles.has(id))roles.set(id,{damageControllers:new Map(),rescueHelpers:new Map()});
 roles.get(id)[role].set(key([ref.ruleId,ref.witnessId]),ref);
 };
 for(const q of c.rules)for(const w of q.witnesses){
 const ref={ruleId:q.ruleId,witnessId:w.id,scope:w.scope,requiredTransitLayers:w.requiredTransitLayers};
 // A damage witness may contain its victim. Only the actual directed
 // control source is a damage-controller, never all witness participants.
 const controllers=q.kind==='damage'?unique(w.edges.filter(e=>e.kind==='control').map(e=>e.from)):[];
 for(const id of controllers)addRole(id,'damageControllers',ref);
 if(q.kind==='rescue'&&w.roles.helper)addRole(w.roles.helper,'rescueHelpers',ref);
 for(const b of strengthUseful.branches){
 for(const id of controllers){
 const a=actor(id),row=b.elements.find(e=>e.element===a.element);
 if(row?.membership==='candidate')balanceRefs.push({...ref,actorId:id,element:a.element,assumedDirection:b.assumedDirection,kind:'balance-candidate-controls-pattern-target',targetActorIds:unique(w.edges.filter(e=>e.kind==='control'&&e.from===id).map(e=>e.to)),actualConflict:null});
 }
 }
 for(const e of w.edges){
 if(!['control','combine'].includes(e.kind))continue;
 for(const id of unique(e.kind==='control'?[e.to]:[e.from,e.to])){
 const a=actor(id),r=requirements.get(a.stem),sourceIds=sourceByStem.get(a.stem)??[];
 if(!sourceIds.length||a.layer!=='visible'||a.dayReference)continue;
 const scope=a.scope==='transit'?'arriving-exact-stem':r?.exactVisible.includes(a.position)?'observed-natal-exact-stem':null;
 if(!scope)continue;
 climateContacts.push({...ref,routeKind:q.kind,fromActorId:e.from,toActorId:e.to,edgeKind:e.kind,climateActorId:id,stem:a.stem,sourceIds,supplyScope:scope,otherNatalExactActorIds:(r?.exactVisible??[]).map(p=>'visible:'+p).filter(x=>x!==id),actualInterference:null});
 }
 }
 }
 const dualRoles=[...roles].flatMap(([actorId,rs])=>{
 const damageRefs=[...rs.damageControllers.values()],rescueRefs=[...rs.rescueHelpers.values()];
 if(!damageRefs.length||!rescueRefs.length)return [];
 // Minimal co-observation is computed only within this fixed candidate.
 // It is not simultaneous effective allocation.
 const minimal=minimalLayerSets(damageRefs.flatMap(d=>rescueRefs.map(r=>[...d.requiredTransitLayers,...r.requiredTransitLayers])));
 return [{actorId,damageRefs,rescueRefs,minimalLayerSets:minimal,actualConflict:null}];
 });
 return {candidateId:c.candidateId,balanceRefs,climateContacts,dualRoles,actualConflict:null};
 });
 return out;
 });
 return {version:INTERPRETATION_CONFLICT_VERSION,status:pattern.status==='restricted'?'restricted':pattern.status==='partial'||strengthUseful.status==='partial'?'partial':'diagnostic',completeHour:pattern.completeHour,pattern,strengthUseful,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['natal-strength-premise-not-recomputed-for-transits','balance-candidate-not-proven-benefit','damage-controller-not-proven-injury','exact-stem-contact-not-effective-interference','conditional-climate-source-not-confirmed','same-candidate-dual-role-not-logical-incompatibility','no-cross-school-role-equivalence','no-conflict-resolution-or-final-selection']};
}
