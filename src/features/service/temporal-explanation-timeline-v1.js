import {SajuError} from '../../core/error.js';
import {getTemporalPillars} from '../../core/temporal-calendar.js';
import {analyzeTemporalExplanation,buildTemporalExplanation,TEMPORAL_EXPLANATION_VERSION} from './temporal-explanation-v1.js';
import {snapshotTemporalContext,compareTemporalContexts} from './temporal-timeline-context-v1.js';
export const TEMPORAL_EXPLANATION_TIMELINE_VERSION='temporal-explanation-timeline-v1-preview';
import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
const stamp=t=>[t.y,t.m,t.d,t.hh,t.mm].reduce((a,b)=>a*100+b,0);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// Hoist only exactly equal fields. Auxiliary rules may depend on transit;
// never assume a field is natal-only from its name.
export function analyzeTemporalExplanationTimeline(input){return buildTemporalTimeline(input,true);}
// Internal reference mode for differential benchmarks; no public policy change.
export function buildTemporalTimeline(input,reuse,sharedPreparation=null){
 if(!input||input.policy!==TEMPORAL_EXPLANATION_TIMELINE_VERSION||!input.birth||!Array.isArray(input.targets)||input.targets.length<1||input.targets.length>120)throw new SajuError('temporal-explanation-timeline-input','1~120개의 분석 시점을 지정해 주세요.');
 const targets=input.targets.map(t=>getTemporalPillars(t).target);
 if(targets.some((t,i)=>i>0&&stamp(t)<=stamp(targets[i-1])))throw new SajuError('temporal-explanation-timeline-order','분석 시점은 중복 없이 시간순으로 지정해 주세요.');
 const prepared=reuse?(sharedPreparation??prepareChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureMethods:true,captureCompound:true})):null;
 const results=targets.map(target=>prepared?buildTemporalExplanation({...input,target,policy:TEMPORAL_EXPLANATION_VERSION},prepared):analyzeTemporalExplanation({...input,target,policy:TEMPORAL_EXPLANATION_VERSION}));
 const snapshots=results.map(snapshotTemporalContext);
 const shared={packet:{}};
 for(const [k,v] of Object.entries(results[0].packet))if(results.every(r=>same(r.packet[k],v)))shared.packet[k]=v;
 for(const k of ['compound','domainContext'])if(results.every(r=>same(r[k],results[0][k])))shared[k]=results[0][k];
 const frames=results.map((r,i)=>{
  const packet=Object.fromEntries(Object.entries(r.packet).filter(([k])=>!Object.hasOwn(shared.packet,k)));
  const s=snapshots[i];
  return {target:targets[i],packet,...Object.fromEntries(['compound','domainContext'].filter(k=>!Object.hasOwn(shared,k)).map(k=>[k,r[k]])),temporalContext:r.temporalContext,status:s.status,features:s.features.map(({content,...f})=>f),rescues:s.rescues};
 });
 const transitions=snapshots.slice(1).map((s,i)=>({fromIndex:i,toIndex:i+1,...compareTemporalContexts(snapshots[i],s)}));
 return {version:TEMPORAL_EXPLANATION_TIMELINE_VERSION,sourceVersion:TEMPORAL_EXPLANATION_VERSION,scope:'sampled-observation-difference',shared,frames,transitions,selectionAuthority:false,empiricallyValidated:false,actualImpact:null,limitations:['equal-field-deduplication-not-compute-reduction','sampled-presence-not-continuous-persistence','no-exact-transition-or-effective-change','frame-local-row-indices','out-of-scope-not-negative-evidence']};
}
