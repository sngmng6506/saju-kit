import {buildSynthesisBundle,USEFUL_ELEMENT_SYNTHESIS_VERSION} from '../../src/features/useful-element/synthesis.js';
import {reviewFormationScope} from './formation-scope-v1.mjs';

const id=(...parts)=>JSON.stringify(parts);
const base=()=>({version:'useful-element-objectives-research-v1',decisionAuthority:false,usefulElement:null,favorableElements:null,unfavorableElements:null,methodOrder:null});
const need=(condition,message)=>{if(!condition)throw Error(message);};
const index=(rows,key)=>{const m=new Map(rows.map(x=>[key(x),x]));need(m.size===rows.length,'duplicate objective source identity');return m;};
// Research-only companion; source references are local to this returned
// bundle. No arbitrary caller-provided evidence or formation verdict.
export function analyzeUsefulElementObjectives(input){
 return buildUsefulElementObjectivesBundle(input).result;
}
// Internal research composition: retain the exact pattern owner without
// adding its large payload to the existing objective review result.
export function buildUsefulElementObjectivesBundle({saju,birthBasis,birth}={}){
 const {result:synthesis,pattern}=buildSynthesisBundle({saju,birthBasis,birth,policy:USEFUL_ELEMENT_SYNTHESIS_VERSION});
 const formation=reviewFormationScope({saju,birthBasis});
 return {pattern,result:{synthesis,formation,objectiveReview:project(synthesis,pattern,formation)}};
}
function project(s,p,f){
 const out={...base(),status:s.status,formationApplicability:null,objectives:[],conditions:[],contacts:[],scenarios:[],
  limitations:['requirements-not-necessity','observations-not-adequacy','shared-element-not-common-effect','contact-not-effective-antagonism','no-method-precedence']};
 need(s.selectionAuthority===false&&s.usefulElement===null&&f.decisionAuthority===false&&f.selectedFamily===null,'authority boundary');
 if(!['diagnostic','partial'].includes(s.status))return out;
 need(f.status===s.status&&f.completeHour===s.completeHour,'chart scope mismatch');
 const v=s.selectionReview.conditionalInterpretation;
 need(v.selectionAuthority===false&&s.selectionReview.selectedElement===null,'selection boundary');
 const conditions=new Map(),objectives=new Map();
 function condition(parts,kind,sourceRef,observation=null){
  const k=id(...parts),row={id:k,kind,sourceRef,observation,truth:null};
  if(conditions.has(k))need(JSON.stringify(conditions.get(k))===JSON.stringify(row),'condition identity collision');
  else conditions.set(k,row);
  return k;
 }
 function objective(parts,method,purpose,sourceRef,observations,prerequisites){
  const k=id(...parts);
  need(!objectives.has(k)&&prerequisites.every(x=>conditions.has(x)),'objective identity or dependency');
  objectives.set(k,{id:k,method,purpose,sourceRef,observations,prerequisites,necessityConfirmed:null,adequacyConfirmed:null,effective:null,usefulnessConfirmed:null});
  return k;
 }
 const ordinary=condition(['ordinary-applicability'],'formation-applicability',{owner:'formation',family:'ordinary',obligations:f.hypotheses.find(h=>h.family==='ordinary').obligations.map(o=>o.id)},'unresolved');
 out.formationApplicability={ordinary:null,special:null,ordinaryConditionId:ordinary,alternativeFamilies:f.hypotheses.filter(h=>!['ordinary','false-follow'].includes(h.family)).map(h=>h.family)};
 const byDirection=new Map(),byCandidate=new Map(),byClimate=new Map(),chartObjectives=[];
 for(const b of s.balance.branches){
  const d=b.assumedDirection,refs=[];
  const direction=condition(['direction',d],'conditional-strength',{owner:'synthesis.balance',assumedDirection:d},s.balance.direction===d?'direction-hypothesis':'alternative-hypothesis');
  for(const c of b.candidates){
   const ref={owner:'synthesis.balance',assumedDirection:d,element:c.element,category:c.category};
   const force=condition(['balance-effect',d,c.element],'effective-action',ref);
   refs.push(objective(['balance',d,c.element],'balance',c.purpose,ref,{presence:c.presence},[ordinary,direction,force]));
  }
  byDirection.set(d,refs);
 }
 for(const c of s.candidates.filter(c=>c.status!=='out-of-scope')){
  const ref={owner:'synthesis.candidates',candidateId:c.candidateId};
  const applicability=condition(['pattern-applicability',c.candidateId],'candidate-applicability',ref,c.status);
  const joint=condition(['pattern-joint-effect',c.candidateId],'effective-joint-plan',ref,c.jointPlanStatus);
  const key=objective(['pattern',c.candidateId],'pattern','review-candidate-preservation-regulation-and-rescue',ref,
   {family:c.family,anchorIds:c.anchors.map(a=>a.id),roleRefs:c.participants.flatMap(a=>a.roles.map(r=>({occurrenceId:a.occurrenceId,role:r.role,kind:r.kind,ruleId:r.ruleId,witnessId:r.witnessId})))},[ordinary,applicability,joint]);
  byCandidate.set(c.candidateId,key);
 }
 const req=index(p.efficacyReview.mechanismReview.climate.requirements,x=>x.stem);
 for(const [groups,alternative] of [[s.climate.groups,false],[s.climate.alternatives,true]])for(const g of groups){
  const ref={owner:'synthesis.climate',groupId:g.id,alternative};
  const context=condition(['climate-context',g.id],alternative?'source-alternative-applicability':'source-baseline-applicability',ref,alternative?g.when:'baseline-profile');
  const supply=condition(['climate-supply',g.id],'adequate-exact-stem-supply',ref);
  const requiredStems=g.stems.map(stem=>{const x=req.get(stem);need(x,'missing exact climate requirement');return {stem,exactVisibleIds:[...x.exactVisibleIds],status:x.status};});
  const key=objective(['climate',g.id],'climate','review-source-climate-requirement',ref,{requiredStems,condition:alternative?g.when:null},[context,supply]);
  byClimate.set(g.id,key);chartObjectives.push(key);
 }
 for(const [i,m] of s.supplementaryMethods.mediation.pairs.entries()){
  const ref={owner:'synthesis.supplementaryMethods.mediation',index:i,from:m.from,to:m.to,via:m.via};
  const needConfrontation=condition(['mediation-need',i],'effective-confrontation',ref,m.robustTopTwo);
  const route=condition(['mediation-route',i],'effective-mediation-path',ref);
  chartObjectives.push(objective(['mediation',i],'mediation','review-mediated-generation',ref,{routeIds:m.routes.map(r=>r.id),routeCount:m.routeCount,absentMediator:m.absentMediator},[needConfrontation,route]));
 }
 for(const m of s.supplementaryMethods.remedy.motifs){
  const ref={owner:'synthesis.supplementaryMethods.remedy',motifId:m.id};
  const disease=condition(['remedy-need',m.id],'effective-injury',ref);
  const cure=condition(['remedy-action',m.id],'effective-remedy',ref);
  chartObjectives.push(objective(['remedy',m.id],'remedy','review-threat-specific-remedy',ref,{targetNodeId:m.target.nodeId,threatNodeId:m.threat.nodeId,remedyElement:m.remedyElement,remedyNodeIds:m.remedies.map(x=>x.node.nodeId)},[disease,cure]));
 }
 const contacts=new Map(),scenarioIds=new Set();
 for(const q of v.scenarios){
  const scenarioId=id(q.candidateId,q.assumedDirection);
  need(!scenarioIds.has(scenarioId)&&byCandidate.has(q.candidateId),'scenario identity');scenarioIds.add(scenarioId);
  need(q.assumedDirection===null||byDirection.has(q.assumedDirection),'direction identity');
  const patternId=byCandidate.get(q.candidateId),contactIds=[];
  for(const c of q.possibleSupplyContacts){
   const climateIds=[...new Set([...c.baselineGroupIds,...c.conditionalAlternativeIds])].map(g=>{need(byClimate.has(g),'unknown climate group');return byClimate.get(g);});
   const key=id(q.candidateId,c.ruleId,c.witnessId,c.scope,c.anchorId,c.from,c.to,c.edgeKind,c.occurrenceId);
   const row={id:key,kind:'possible-pattern-climate-contact',patternObjectiveId:patternId,climateObjectiveIds:climateIds,
    sourceRef:{owner:'synthesis.priorityReview',candidateId:q.candidateId,ruleId:c.ruleId,witnessId:c.witnessId,scope:c.scope,anchorId:c.anchorId,from:c.from,to:c.to,edgeKind:c.edgeKind,occurrenceId:c.occurrenceId},
    interferenceConfirmed:null};
   if(contacts.has(key))need(JSON.stringify(contacts.get(key))===JSON.stringify(row),'contact identity collision');
   else contacts.set(key,row);
   contactIds.push(key);
  }
  out.scenarios.push({id:scenarioId,candidateId:q.candidateId,assumedDirection:q.assumedDirection,
   objectiveIds:[patternId,...(byDirection.get(q.assumedDirection)??[]),...chartObjectives],contactIds:[...new Set(contactIds)],
   ordinaryConditionId:ordinary,existingPriorityClauseIds:[...q.priorityClauseIds],existingReviewObligations:[...q.reviewObligations],
   additionalReviewObligations:['validate-ordinary-applicability'],selectedElement:null});
 }
 out.objectives=[...objectives.values()];out.conditions=[...conditions.values()];out.contacts=[...contacts.values()];
 return out;
}
