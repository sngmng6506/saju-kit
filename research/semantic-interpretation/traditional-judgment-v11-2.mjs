import {analyzeTraditionalJudgment,TRADITIONAL_JUDGMENT_VERSION} from './traditional-judgment-v11.mjs';
import {stemInfo,elementRelation} from '../../src/core/elements.js';
import {SajuError} from '../../src/core/error.js';

export const SYNTHESIZED_JUDGMENT_VERSION='traditional-judgment-v11.2-preview';
const unique=xs=>[...new Set(xs)].sort();
const common=lists=>lists.length?unique(lists[0]).filter(x=>lists.every(a=>a.includes(x))):[];
const distinctRoles=xs=>[...new Map(xs.map(x=>[JSON.stringify([x.candidateId,x.actorId,x.ruleId,x.witnessId,x.role]),x])).values()];
const empty=()=>({status:'unresolved',method:null,element:null,reason:'no-discriminating-preference',candidateElements:[],matchingClimateStems:[]});
// An explicit ordinary-chart engineering convention, not a universal
// priority of classical schools. Non-membership is not a negative sign.
export function synthesize(r,day){
 const chosen=r.candidateReadings.filter(c=>r.primary?.candidateIds.includes(c.candidateId));
 const active=r.primary?chosen:r.candidateReadings;
 const positives=distinctRoles(active.flatMap(c=>c.elementReading.positive.map(x=>({...x,candidateId:c.candidateId})))),negatives=distinctRoles(active.flatMap(c=>c.elementReading.negative.map(x=>({...x,candidateId:c.candidateId}))));
 const anchors=unique(active.flatMap(c=>c.patternAnchors.map(a=>a.element).filter(Boolean)));
 const adverse=unique(negatives.map(a=>a.element)),support=unique(positives.map(a=>a.element));
 const mixed=adverse.filter(e=>support.includes(e)||anchors.includes(e));
 const usable=e=>!adverse.includes(e);
 const m=r.methods,comparison=m?.strengthComparison;
 const direction=comparison?.state==='same-direction-hypothesis'&&['strong','weak'].includes(comparison.balanceDirection)&&comparison.balanceDirection===comparison.patternDirection?comparison.balanceDirection:null;
 const balance=direction?unique(m.balance.branches.find(b=>b.assumedDirection===direction)?.candidateElements??[]):[];
 const stems=unique(m?.climate.baselineGroups.flatMap(g=>g.stems)??[]),climate=unique(stems.map(s=>stemInfo(s).element));
 const conditionalClimate=!!m?.climate.alternatives.length;
 const priority=common(chosen.map(c=>c.elementReading.priorityCandidates)).filter(usable);
 const overlap=priority.filter(e=>balance.includes(e));
 const climateOverlap=priority.filter(e=>climate.includes(e));
 let useful=empty();
 const select=(element,method,reason,candidateElements)=>{useful={status:'preferred',element,method,reason,candidateElements,matchingClimateStems:stems.filter(s=>stemInfo(s).element===element)};};
 if(r.completeHour&&m){
  if(priority.length===1)select(priority[0],'pattern','unique-shared-pattern-role',priority);
  else if(overlap.length===1)select(overlap[0],'pattern','pattern-balance-intersection',priority);
  else if(!conditionalClimate&&climateOverlap.length===1)select(climateOverlap[0],'pattern','pattern-climate-intersection',priority);
  else if(priority.length>1)useful={...empty(),candidateElements:priority,reason:'competing-pattern-roles'};
  else {
   const pool=balance.filter(usable),joint=pool.filter(e=>climate.includes(e));
   if(joint.length===1&&!conditionalClimate)select(joint[0],'balance','balance-climate-intersection',pool);
   else if(pool.length===1)select(pool[0],'balance','single-nonadverse-balance-candidate',pool);
   else if(pool.length>1){
    const preferred=pool.filter(e=>{const rel=elementRelation(day,e);return rel.type==='generate'&&rel.direction===(direction==='strong'?'left-to-right':'right-to-left');});
    if(preferred.length===1)select(preferred[0],'balance',direction==='strong'?'ordinary-output-first':'ordinary-resource-first',pool);
    else useful={...empty(),candidateElements:pool,reason:'competing-balance-candidates'};
   }else if(!direction&&!conditionalClimate&&climate.length===1&&usable(climate[0]))select(climate[0],'climate','single-baseline-climate-element',climate);
  }
 }
 const selected=useful.element;
 const assistants=useful.method==='pattern'?distinctRoles(chosen.flatMap(c=>{
  const routes=c.reading==='rescue-favored'?c.rescue.flatMap(t=>t.alternatives):c.support;
  return c.elementReading.positive.filter(p=>p.element===selected&&routes.some(a=>a.ruleId===p.ruleId&&a.witnessId===p.witnessId)).map(x=>({...x,candidateId:c.candidateId}));
 })):[];
 const assistantIds=unique(assistants.map(a=>a.actorId));
 const favorable=common(chosen.map(c=>c.elementReading.favorableCandidates)).filter(e=>e!==selected&&usable(e));
 const unfavorable=common(chosen.map(c=>c.elementReading.unfavorableCandidates)).filter(e=>!mixed.includes(e)&&e!==selected);
 const notes=[];
 if(selected&&balance.length&&!balance.includes(selected))notes.push('outside-agreed-balance-candidates');
 if(selected&&climate.length&&!climate.includes(selected))notes.push('outside-baseline-climate-elements');
 if(conditionalClimate)notes.push('climate-alternatives-unresolved');
 if(!direction)notes.push('balance-direction-unresolved');
 if(!r.primary)notes.push('pattern-family-unresolved');
 return {scope:'ordinary-chart-assumed',useful,patternUse:{anchors:r.primary?.patternAnchorCandidates??[]},assistant:{preferredActorId:assistantIds.length===1?assistantIds[0]:null,candidates:assistants},favorableElements:favorable,unfavorableElements:unfavorable,mixedElements:mixed,roleEvidence:{positive:positives,negative:negatives},methodContext:{balanceDirection:direction,balanceCandidates:balance,climateBaselineStems:stems,conditionalClimate,mediationElements:unique(m?.mediation.pairs.map(p=>p.via)??[]),remedyElements:unique(m?.remedy.motifs.map(p=>p.remedyElement)??[])},notes};
}
export function analyzeSynthesizedJudgment(input){
 if(!input||input.policy!==SYNTHESIZED_JUDGMENT_VERSION)throw new SajuError('pattern-policy','종합 해석 정책을 명시해야 합니다.');
 const base=analyzeTraditionalJudgment({...input,policy:TRADITIONAL_JUDGMENT_VERSION});
 const synthesis=base.methods?synthesize(base,stemInfo(input.saju.pillars.day.stem).element):null;
 return {...base,version:SYNTHESIZED_JUDGMENT_VERSION,synthesis,limitations:[...(base.limitations??[]).filter(x=>x!=='cross-method-priority-not-selected'), 'no-universal-method-priority','ordinary-chart-fallback-convention','element-preference-not-universal-effect','special-pattern-gate-pending']};
}
