import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {stemInfo,elementRelation} from '../../core/elements.js';
import {stemCombination} from '../../core/relations.js';
import {tenGodForStem} from '../../core/natal.js';
import {analyzePatternPolicy} from '../pattern/pipeline.js';
import {outcomeRules,OUTCOME_SOURCE} from '../pattern/outcome-rules.js';
import {reviewOutcomeGraph} from '../pattern/outcome-graph.js';
import {reviewStorageOutcome} from '../pattern/outcome-storage.js';
import {analyzeDynamicContacts,DYNAMIC_CONTACT_VERSION,DYNAMIC_CONTACT_CONVENTION} from './dynamic-contact-v1.js';

export const PATTERN_TRANSIT_CONDITIONS_VERSION='pattern-transit-conditions-v1-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)];
const bad=()=>new SajuError('pattern-transit-conditions-input','행운 성패 조건 분석 정책과 시점을 확인해 주세요.');
const slot=a=>a.scope==='transit'?'transit:'+a.transitLayer+':stem':a.position+':'+a.layer;
const rolesKey=r=>key(Object.entries(r));
function enumerate(rules,actors,anchors,day,available,complete){
 const byId=new Map(actors.map(a=>[a.id,a]));
 const visible=actors.filter(a=>a.layer==='visible'&&!a.dayReference);
 const pool=selector=>selector==='anchor'?anchors:selector==='day'?[day]:visible.filter(a=>selector.includes(a.tenGod));
 const results=[];
 for(const def of rules){
 const threats=def.kind==='rescue'?results.find(r=>r.ruleId===def.threat)?.witnesses:null;
 if(def.kind==='rescue'&&!threats)throw Error('invalid rescue rule');
 const seeds=threats?threats.map(w=>({roles:w.roles,threatId:w.id})): [{roles:{},threatId:null}];
 const witnesses=[];
 for(const seed of seeds){
 let assignments=[seed.roles];
 for(const [role,selector] of Object.entries(def.roles))assignments=assignments.flatMap(row=>pool(selector).filter(a=>!Object.values(row).some(id=>slot(byId.get(id))===slot(a))).map(a=>({...row,[role]:a.id})));
 for(const roles of assignments){
 const edges=def.edges.map(([from,to,kind])=>{
 const a=byId.get(roles[from]),b=byId.get(roles[to]);
 const relation=elementRelation(a.element,b.element);
 const observed=kind==='combine'?a.layer==='visible'&&b.layer==='visible'&&!!stemCombination(a.stem,b.stem):relation.type===kind&&relation.direction==='left-to-right';
 return observed?{from:a.id,to:b.id,kind,effective:null}:null;
 });
 if(edges.some(e=>e===null))continue;
 const requiredTransitLayers=available.filter(l=>Object.values(roles).some(id=>byId.get(id).transitLayer===l));
 witnesses.push({id:key([def.id,rolesKey(roles)]),roles,edges,threatWitnessId:seed.threatId,requiredTransitLayers,scope:requiredTransitLayers.length?'arrival-assisted':'natal',effective:null});
 }
 }
 results.push({ruleId:def.id,kind:def.kind,threatRuleId:def.threat??null,witnesses,observed:witnesses.length?true:complete?false:null,unresolvedConditions:[...def.unresolved],effective:null});
 }
 return results;
}
export function analyzePatternTransitConditions(input){
 if(!input||input.policy!==PATTERN_TRANSIT_CONDITIONS_VERSION||!input.birth||input.target!==undefined)throw bad();
 const chart=getSaju(input.birth);
 const temporal=analyzeDynamicContacts({...input,policy:DYNAMIC_CONTACT_VERSION,convention:DYNAMIC_CONTACT_CONVENTION});
 const prior=analyzePatternPolicy({saju:chart,birthBasis:input.birthBasis,policy:'pattern-useful-element-v10'},10);
 const base={version:PATTERN_TRANSIT_CONDITIONS_VERSION,source:OUTCOME_SOURCE,status:temporal.status,completeHour:prior.completeHour,transitLayers:temporal.transitLayers,selectionAuthority:false,actualPatternChange:null,formed:null,broken:null,rescued:null,actualOutcome:null,limitations:['existing-structural-rule-registry-only','natal-anchors-fixed','visible-arrivals-only','transit-hidden-stems-not-role-participants','no-transit-strength-or-combination-effect','new-witness-not-effective-formation','no-new-family-selection','missing-layer-not-absence']};
 if(!prior.selection)return {...base,candidates:[],natalActors:[],frames:temporal.frames.map(f=>({target:f.target,status:f.status,layers:f.layers,missingLayers:f.missingLayers,arrivals:[],candidates:[],actualOutcome:null}))};
 const natalActors=prior.routeReview.occurrences.map(a=>({id:a.id,position:a.position,layer:a.layer,stem:a.stem,element:a.element,tenGod:a.tenGod,dayReference:a.dayReference,scope:'natal',transitLayer:null}));
 const byId=new Map(natalActors.map(a=>[a.id,a])),day=byId.get('visible:day');
 const candidates=prior.selection.candidates.flatMap(c=>{
 const rules=outcomeRules(c.family);if(!rules.length)return [];
 const native=reviewStorageOutcome(prior,reviewOutcomeGraph(prior,c,rules));
 if(!native.anchorIds.length)return [];
 const anchors=native.anchorIds.map(id=>byId.get(id));
 const baseline=enumerate(rules,natalActors,anchors,day,[],prior.completeHour);
 // Ensure the generalized structural enumerator exactly replays native
 // natal witness roles before using it on arrivals.
 for(const row of baseline){
 const original=native.rules.find(r=>r.id===row.ruleId);
 const signatures=xs=>xs.map(w=>rolesKey(w.roles)).sort();
 if(key(signatures(row.witnesses))!==key(signatures(original.witnesses)))throw Error('pattern transit natal replay mismatch');
 row.unresolvedConditions=[...original.unresolvedConditions];
 }
 return [{candidateId:c.id,family:c.family,anchorIds:native.anchorIds,anchorBasis:native.anchorBasis,rules:baseline}];
 });
 const frames=temporal.frames.map(f=>{
 const available=f.layers.filter(l=>l.pillar).map(l=>l.id);
 const arrivals=f.layers.filter(l=>l.pillar).map(l=>({id:'transit:'+l.id+':visible',position:null,layer:'visible',stem:l.pillar.stem,element:stemInfo(l.pillar.stem).element,tenGod:tenGodForStem(chart.pillars.day.stem,l.pillar.stem),dayReference:false,scope:'transit',transitLayer:l.id}));
 const complete=prior.completeHour&&!f.missingLayers.length&&f.status!=='unavailable';
 const actors=[...natalActors,...arrivals];
 const reviews=f.status==='unavailable'?[]:candidates.map(c=>{
 const all=enumerate(outcomeRules(c.family),actors,c.anchorIds.map(id=>byId.get(id)),day,available,complete);
 const rules=all.map(row=>{
 const baseline=c.rules.find(r=>r.ruleId===row.ruleId),natalIds=baseline.witnesses.map(w=>w.id),added=row.witnesses.filter(w=>w.scope==='arrival-assisted');
 return {...row,unresolvedConditions:baseline.unresolvedConditions,natalWitnessIds:natalIds,newWitnessIds:added.map(w=>w.id),newCondition:added.length?baseline.observed===false?'newly-observed':baseline.observed===true?'additional-witness':'arrival-observed-natal-unknown':complete?'not-observed':'unresolved'};
 });
 return {candidateId:c.candidateId,family:c.family,anchorIds:c.anchorIds,rules,formationCandidateRuleIds:rules.filter(r=>r.kind==='support'&&r.newWitnessIds.length).map(r=>r.ruleId),damageCandidateRuleIds:rules.filter(r=>r.kind==='damage'&&r.newWitnessIds.length).map(r=>r.ruleId),rescueCandidateRuleIds:rules.filter(r=>r.kind==='rescue'&&r.newWitnessIds.length).map(r=>r.ruleId),actualOutcome:null};
 });
 return {target:f.target,status:f.status,layers:f.layers,missingLayers:f.missingLayers,arrivals,candidates:reviews,actualOutcome:null};
 });
 return {...base,natalActors,candidates,frames};
}
