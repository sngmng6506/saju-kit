import {analyzeConditionalJudgmentV3,CONDITIONAL_JUDGMENT_V3_VERSION} from './conditional-judgment-v3.js';
import {SajuError} from '../../core/error.js';
export const PATTERN_ROUTE_SYNTHESIS_VERSION='pattern-route-synthesis-v1-preview';
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]);
const signature=roles=>Object.entries(roles).sort(([a],[b])=>a.localeCompare(b));
const routeId=(ruleId,roles)=>key([ruleId,signature(roles)]);
const grounded=w=>['direct-root-route','route-with-indirect-supply'].includes(w.state);
const projectedGrounded=a=>a.state==='projected-route-grounded';
// Group identical rule/role assignments within one candidate and scenario.
// Different evidence states are retained, never voted on or summed.
export function synthesizeCandidateRoutes(raw,capacity,projected,complete){
 const rawIndex=new Map(raw.rules.flatMap(r=>r.witnesses.map(w=>[key([r.ruleId,w.id]),{rule:r,w}])));
 const groups=new Map(),originalIndex=new Map(),alternativeIndex=new Map();
 function add(rule,roles,source){
 const id=routeId(rule.ruleId,roles);
 if(!groups.has(id))groups.set(id,{id,ruleId:rule.ruleId,kind:rule.kind,roles:Object.fromEntries(signature(roles)),sources:[],threatRouteIds:[],actualEffect:null});
 const g=groups.get(id);
 if(g.kind!==rule.kind)throw Error('route synthesis rule kind mismatch');
 g.sources.push(source);return id;
 }
 for(const w of capacity.witnesses){
 const r=rawIndex.get(wk(w));if(!r)throw Error('route synthesis original missing');
 const id=add(r.rule,r.w.roles,{type:'original',ruleId:w.ruleId,witnessId:w.witnessId,alternativeId:null,state:w.state,grounded:grounded(w),threatRuleId:w.threatRuleId,threatWitnessId:w.threatWitnessId,actualEffect:null});
 originalIndex.set(wk(w),id);
 }
 for(const w of projected.witnesses){
 const r=rawIndex.get(wk(w));if(!r||!originalIndex.has(wk(w)))throw Error('route synthesis projected witness missing');
 for(const a of w.alternatives){
 const id=add(r.rule,a.roles,{type:'projection',ruleId:w.ruleId,witnessId:w.witnessId,alternativeId:a.id,state:a.state,grounded:projectedGrounded(a),threatRuleId:w.threatRuleId,threatWitnessId:w.threatWitnessId,projectedThreatRefs:a.projectedThreatRefs??[],actualEffect:null});
 alternativeIndex.set(key([w.ruleId,w.witnessId,a.id]),id);
 }
 }
 for(const g of groups.values()){
 g.grounded=g.sources.some(s=>s.grounded);
 g.originalObserved=g.sources.some(s=>s.type==='original');
 g.originalGrounded=g.sources.some(s=>s.type==='original'&&s.grounded);
 g.projectionGrounded=g.sources.some(s=>s.type==='projection'&&s.grounded);
 g.groundingBasis=g.originalGrounded?'original-grounded':g.projectionGrounded?'projection-grounded':'unresolved';
 g.sourceStateDiversity=[...new Set(g.sources.map(s=>s.state))];
 if(g.kind!=='rescue')continue;
 for(const s of g.sources){
 const ids=s.type==='original'?[originalIndex.get(key([s.threatRuleId,s.threatWitnessId]))]:s.projectedThreatRefs.map(t=>alternativeIndex.get(key([t.ruleId,t.witnessId,t.alternativeId])));
 if(ids.length!==1||ids.some(id=>!id||groups.get(id)?.kind!=='damage'))throw Error('route synthesis exact threat missing');
 for(const id of ids){
 const threat=groups.get(id);
 if(!Object.entries(threat.roles).every(([role,actor])=>g.roles[role]===actor))throw Error('route synthesis inherited role mismatch');
 if(!g.threatRouteIds.includes(id))g.threatRouteIds.push(id);
 }
 }
 // With a fixed rule and role assignment the inherited threat is unique.
 if(g.threatRouteIds.length!==1)throw Error('route synthesis ambiguous threat');
 }
 const routes=[...groups.values()];
 const supports=routes.filter(g=>g.kind==='support');
 const threats=routes.filter(g=>g.kind==='damage').map(g=>{
 const rescues=routes.filter(r=>r.kind==='rescue'&&r.threatRouteIds.includes(g.id));
 const available=rescues.filter(r=>r.grounded);
 return {threatRouteId:g.id,threatGrounded:g.grounded,rescueRouteIds:rescues.map(r=>r.id),groundedRescueRouteIds:available.map(r=>r.id),
 state:!complete?'scope-incomplete':!g.grounded?'threat-basis-unresolved':available.length?'grounded-threat-with-grounded-rescue':rescues.length?'grounded-threat-rescue-basis-unresolved':'grounded-threat-no-covered-rescue',actualResolution:null};
 });
 const supportRouteIds=supports.filter(r=>r.grounded).map(r=>r.id);
 const groundedThreatIds=threats.filter(t=>t.threatGrounded).map(t=>t.threatRouteId);
 const groundedThreatWithRescueIds=threats.filter(t=>t.threatGrounded&&t.groundedRescueRouteIds.length).map(t=>t.threatRouteId);
 const groundedThreatWithoutGroundedRescueIds=threats.filter(t=>t.threatGrounded&&!t.groundedRescueRouteIds.length).map(t=>t.threatRouteId);
 const state=!complete?'scope-incomplete':supportRouteIds.length&&groundedThreatIds.length?'support-and-damage-evidence':supportRouteIds.length?'support-evidence-only':groundedThreatIds.length?'damage-evidence-only':'no-grounded-support-or-damage';
 return {candidateId:raw.candidateId,family:raw.family,routes,threats,supportRouteIds,groundedThreatIds,groundedThreatWithRescueIds,groundedThreatWithoutGroundedRescueIds,state,actualFormation:null,actualDamage:null,actualRescue:null};
}
export function analyzePatternRouteSynthesis(input){
 if(!input||input.policy!==PATTERN_ROUTE_SYNTHESIS_VERSION||input.target!==undefined)throw new SajuError('pattern-route-synthesis-input','격국 경로 종합 정책과 시점을 확인해 주세요.');
 const base=analyzeConditionalJudgmentV3({...input,policy:CONDITIONAL_JUDGMENT_V3_VERSION});
 const cap=base.hidden.transit.access.capacity;
 const frames=cap.frames.map(f=>({index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const p=base.hidden.frames[f.index].scenarios[j],raw=cap.v2.review.pattern.frames[f.index];
 if(key(p.activeLayers)!==key(s.activeLayers))throw Error('route synthesis scope mismatch');
 const candidates=s.candidates.map(c=>{
 const original=raw.candidates.find(x=>x.candidateId===c.candidateId),projected=p.candidates.find(x=>x.candidateId===c.candidateId);
 if(!original||!projected)throw Error('route synthesis candidate missing');
 return synthesizeCandidateRoutes(original,c,projected,s.completeScope);
 });
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,candidates,actualOutcome:null};
 }),actualOutcome:null}));
 return {version:PATTERN_ROUTE_SYNTHESIS_VERSION,status:base.status,completeHour:base.completeHour,base,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['same-candidate-rule-role-assignment-deduplication','shared-physical-evidence-not-independent','grounded-source-not-effective-action','rescue-coverage-not-neutralization','no-unobserved-route-as-negative-evidence','no-cross-family-vote','no-final-selection']};
}
