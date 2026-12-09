import {analyzePatternActionReview,PATTERN_ACTION_REVIEW_VERSION} from './pattern-action-review-v1.js';
import {analyzeStrengthUsefulEvidence,STRENGTH_USEFUL_EVIDENCE_VERSION} from './strength-useful-evidence-v1.js';
import {stemInfo} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
export const USEFUL_OBJECTIVE_PRIORITY_VERSION='useful-objective-priority-v1-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)],subset=(a,b)=>a.every(x=>b.includes(x));
const ref=w=>({ruleId:w.ruleId,witnessId:w.witnessId});
const wk=w=>key([w.ruleId,w.witnessId]);
const elements=['wood','fire','earth','metal','water'];
// Tiers order review evidence for a single declared objective, never
// effective force, method precedence or a global favorable element.
function tiers(options,complete){
 const observed=options.filter(o=>o.screenMet===true).map(o=>o.actorId);
 const pending=options.filter(o=>o.screenMet!==true).map(o=>o.actorId);
 return {screenMetActorIds:observed,reviewActorIds:pending,
 reviewOrder:complete&&observed.length&&pending.length?[observed,pending]:null,actualPriority:null};
}
export function analyzeUsefulObjectivePriority(input){
 if(!input||input.policy!==USEFUL_OBJECTIVE_PRIORITY_VERSION||input.target!==undefined)throw new SajuError('useful-objective-priority-input','용신 목적별 검토 정책과 시점을 확인해 주세요.');
 const {birth,birthBasis,targets,gender,transitLayers}=input;
 const review=analyzePatternActionReview({birth,birthBasis,targets,gender,transitLayers,policy:PATTERN_ACTION_REVIEW_VERSION});
 return projectUsefulObjectivePriority({birth,birthBasis},review);
}
// Internal projection on a request-owned review, not a public input contract.
export function projectUsefulObjectivePriority({birth,birthBasis},review){
 const strengthUseful=analyzeStrengthUsefulEvidence({birth,birthBasis,policy:STRENGTH_USEFUL_EVIDENCE_VERSION});
 if(review.completeHour!==strengthUseful.completeHour||(review.status==='restricted')!==(strengthUseful.status==='restricted'))throw Error('useful objective scope mismatch');
 const authority=strengthUseful.authority,matrix=authority.fiveMethodReview;
 const climateSources=authority.sourceReview.candidates;
 const frames=review.frames.map(f=>{
 const empty={index:f.index,target:f.target,status:f.status,scenarios:[],actualOutcome:null};
 if(!f.scenarios.length)return empty;
 const action=review.action.frames[f.index],pattern=review.pattern.frames[f.index];
 const roots=new Map(action.rootReviews.map(r=>[r.actorId,r]));
 const rawCandidates=new Map(pattern.candidates.map(c=>[c.candidateId,c]));
 const scenarios=f.scenarios.map(s=>{
 const active=s.activeLayers,as=action.scenarios.find(a=>key(a.activeLayers)===key(active));
 if(!as)throw Error('useful objective scenario mismatch');
 const rows=new Map(as.rows.map(r=>[r.actorId,r]));
 const actors=action.actors.filter(a=>a.id!=='visible:day'&&subset(a.requiredTransitLayers,active));
 const activeContacts=action.contacts.filter(c=>subset(c.requiredTransitLayers,active));
 const basic=a=>{
 const row=rows.get(a.id);if(!row)throw Error('useful objective root row missing');
 const rootIds=row.unclashedSubstantialRootIds;
 const exactRootIds=rootIds.filter(id=>roots.get(a.id).roots.some(r=>r.id===id&&r.match==='exact-stem'));
 const combinationContactIds=activeContacts.filter(c=>c.type==='stem.combine'&&c.slots.includes(a.slot)).map(c=>c.id);
 return {actorId:a.id,stem:a.stem,element:a.element,rootIds,exactRootIds,combinationContactIds,actualSupply:null};
 };
 const actorRows=actors.map(basic);
 const climate=climateSources.map(c=>{
 const member=stem=>{
 const options=actorRows.filter(a=>a.stem===stem).map(a=>({...a,screenMet:s.completeScope&&a.exactRootIds.length>0&&!a.combinationContactIds.length}));
 return {stem,element:stemInfo(stem).element,options,observed:options.length?true:s.completeScope?false:null,...tiers(options,s.completeScope)};
 };
 const group=stems=>{
 const members=stems.map(member);
 return {members,allExactStemsObserved:members.every(m=>m.observed===true)?true:members.some(m=>m.observed===false)?false:null,actualAdequacy:null};
 };
 return {sourceId:c.id,kind:c.kind,sourceOrder:c.order,when:c.when,groups:c.groups===null?null:c.groups.map(group),ungrouped:c.groups===null?group(c.stems):null,conditionResolved:false,actualPriority:null};
 });
 const balance=strengthUseful.branches.map(b=>({assumedDirection:b.assumedDirection,candidateElements:b.elements.filter(e=>e.membership==='candidate').map(e=>e.element),options:actorRows.filter(a=>b.elements.some(e=>e.element===a.element&&e.membership==='candidate')).map(a=>({...a,role:'natal-balance-candidate-membership'})),actualPriority:null}));
 const candidates=s.candidates.map(c=>{
 const raw=rawCandidates.get(c.candidateId);
 if(!raw)throw Error('useful objective candidate missing');
 const native=new Map(raw.rules.flatMap(r=>r.witnesses.map(w=>[key([r.ruleId,w.id]),w])));
 const helperOptions=ws=>{
 const byActor=new Map();
 for(const w of ws){
 const original=native.get(wk(w));if(!original)throw Error('useful objective witness missing');
 // Restrict to explicitly designated helpers/controllers; anchors and
 // damage participants do not become useful-element options.
 const ids=unique(w.kind==='rescue'?[original.roles.helper].filter(Boolean):[original.roles.helper,original.roles.controller].filter(Boolean));
 for(const id of ids){
 const actor=actorRows.find(a=>a.actorId===id);if(!actor)continue;
 if(!byActor.has(id))byActor.set(id,{...actor,witnessRefs:[],screenMetRefs:[]});
 const entry=byActor.get(id);entry.witnessRefs.push(ref(w));
 if(w.screen==='root-contact-screen-met')entry.screenMetRefs.push(ref(w));
 }
 }
 return [...byActor.values()].map(a=>({...a,screenMet:s.completeScope&&a.screenMetRefs.length>0}));
 };
 const support=c.witnesses.filter(w=>w.kind==='support');
 const supportObjectives=unique(support.map(w=>w.ruleId)).map(ruleId=>{
 const options=helperOptions(support.filter(w=>w.ruleId===ruleId));
 return {ruleId,options,...tiers(options,s.completeScope)};
 });
 const rescueObjectives=c.threats.map(t=>{
 const refs=new Set(t.rescueRefs.map(wk));
 const options=helperOptions(c.witnesses.filter(w=>w.kind==='rescue'&&refs.has(wk(w))&&w.threatRuleId===t.threat.ruleId&&w.threatWitnessId===t.threat.witnessId));
 return {threat:t.threat,threatScreen:t.threatScreen,options,...tiers(options,s.completeScope)};
 });
 const damageContexts=c.witnesses.filter(w=>w.kind==='damage').flatMap(w=>{
 const original=native.get(wk(w));if(!original)throw Error('useful objective damage missing');
 return unique(original.edges.filter(e=>e.kind==='control').map(e=>e.from)).flatMap(id=>actorRows.some(a=>a.actorId===id)?[{...ref(w),actorId:id,screen:w.screen,actualInjury:null}]:[]);
 });
 // This context matrix preserves method-specific evidence without
 // projecting element-level mediation/remedy into an exact actor claim.
 const elementContexts=elements.map(element=>{
 const nativeRow=matrix.elements.find(e=>e.element===element);
 return {element,actorIds:actorRows.filter(a=>a.element===element).map(a=>a.actorId),balanceDirections:balance.filter(b=>b.candidateElements.includes(element)).map(b=>b.assumedDirection),climateSourceIds:climateSources.filter(x=>x.stems.some(stem=>stemInfo(stem).element===element)).map(x=>x.id),supportRuleIds:supportObjectives.filter(o=>o.options.some(a=>a.element===element)).map(o=>o.ruleId),rescueThreatRefs:rescueObjectives.filter(o=>o.options.some(a=>a.element===element)).map(o=>o.threat),damageRefs:damageContexts.filter(d=>actorRows.some(a=>a.actorId===d.actorId&&a.element===element)),mediationPaths:nativeRow?.mediationPaths??[],remedyPaths:nativeRow?.remedyPaths??[],actualPriority:null};
 });
 return {candidateId:c.candidateId,supportObjectives,rescueObjectives,damageContexts,elementContexts,selectedElement:null};
 });
 return {activeLayers:active,completeScope:s.completeScope,climate,balance,candidates,actualPriority:null};
 });
 return {...empty,scenarios};
 });
 return {version:USEFUL_OBJECTIVE_PRIORITY_VERSION,status:review.status==='restricted'?'restricted':review.status==='partial'||strengthUseful.status==='partial'?'partial':'diagnostic',completeHour:review.completeHour,review,strengthUseful,frames,selectionAuthority:false,empiricallyValidated:false,usefulElement:null,actualOutcome:null,limitations:['review-order-within-same-objective-only','screen-met-not-effective-supply','exact-stem-climate-not-element-substitution','climate-source-group-order-not-global-precedence','conditional-source-not-activated','natal-balance-premise-only','element-level-mediation-remedy-not-exact-actor','damage-context-not-unfavorable-verdict','no-method-vote-or-final-selection','fixed-natal-pattern-candidate']};
}
