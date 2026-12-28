import {SajuError} from '../core/error.js';
import {getSaju} from '../core/calendar.js';
import {analyzeNatalStructure} from '../core/natal.js';
import {createMethodEvidence} from './method-evidence.js';
import {evaluateSeasonRobustness,MULTIAXIS_V4_VERSION} from './strength/season-robustness.js';
import {buildOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from './pattern/outcome-review-v10.js';
import {buildSynthesisBundle,USEFUL_ELEMENT_SYNTHESIS_VERSION} from './useful-element/synthesis.js';
import {analyzeUsefulElementTransitV4,USEFUL_ELEMENT_TRANSIT_V4_VERSION} from './transit/pattern-review.js';

import {evaluateTemporalContext,TEMPORAL_CONTEXT_VERSION} from './transit/temporal-context.js';

import {analyzeShinsal,SHINSAL_VERSION} from './shinsal/index.js';

export const SAJU_ANALYSIS_VERSION='saju-analysis-v1';
const names=Object.freeze(['natal','strength','pattern','usefulElement','transit','temporal','shinsal']);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const fail=(code,msg)=>{throw new SajuError(code,msg);};
const envelope=(policy,result,status=result.status)=>({policy,status,result});

// A fixed convenience policy; no supplied chart, evidence, weight or decision
// authority. Internal provider lifetime is exactly one synchronous request.
export function analyzeSaju(input){
 if(!record(input)||!record(input.birth))fail('analysis-input','출생 정보 객체가 필요합니다.');
 if(input.policy!==undefined&&input.policy!==SAJU_ANALYSIS_VERSION)fail('analysis-policy','지원하지 않는 통합 분석 정책입니다.');
 const requested=input.modules===undefined?['natal']:input.modules;
 if(!Array.isArray(requested)||requested.length===0||Array.from(requested).some(m=>!names.includes(m))||new Set(requested).size!==requested.length)fail('analysis-modules','올바른 중복 없는 분석 모듈을 지정해야 합니다.');
 const selected=new Set(requested);
 const interpretation=requested.some(m=>m!=='natal');
 const basis=input.birthBasis??(interpretation?null:'provisional-chart');
 if(!['verified-chart','provisional-chart'].includes(basis))fail('strength-birth-basis','원국 확정 여부를 명시해야 합니다.');
 if(selected.has('transit')){
  const t=input.transit;
  if(!record(t)||!Number.isInteger(t.fromYear)||!Number.isInteger(t.toYear)||t.fromYear<1900||t.toYear>2100||t.fromYear>t.toYear)fail('year-range','올바른 연도 구간이 필요합니다.');
  if(!['남','여'].includes(input.gender))fail('gender','대운 분석의 전통적 성별 구분을 지정해야 합니다.');
 }
 if(selected.has('temporal')&&!record(input.temporal))fail('temporal-input','시간축 분석 대상 시각이 필요합니다.');
 const b=input.birth;
 // Only calendar input fields are forwarded. Retain unsupported-option
 // errors, rather than accepting an alternative convention silently.
 const birth={y:b.y,m:b.m,d:b.d,hh:b.hh,mm:b.mm,calendar:b.calendar,leapMonth:b.leapMonth,timezone:b.timezone,options:b.options};
 const chart=getSaju(birth);
 const completeHour=chart.pillars.hour!==null;
 // Transit accepts solar birth only. The calendar has already converted
 // lunar input; never reinterpret its lunar month/day as Gregorian.
 const solarBirth={...chart.solar,hh:b.hh??null,mm:b.mm??null,timezone:b.timezone??'Asia/Seoul',calendar:'solar'};
 // An uncertain birth period must not become an exact timestamp during
 // calendar normalization. Keep legacy temporal V1 behavior separate.
 const birthContext=b.period!=null?{...solarBirth,period:b.period}:solarBirth;
 if(selected.has('transit')&&input.transit.fromYear<solarBirth.y)fail('year-range','출생 연도 이전은 분석하지 않습니다.');
 const args={saju:chart,birthBasis:basis};
 const provider=requested.some(m=>m!=='transit'&&m!=='temporal'&&m!=='shinsal')?createMethodEvidence():null;
 // Same birth-aware V10 context whether pattern is requested on its own
 // or together with synthesis. Standalone legacy V10 remains birth-agnostic.
 const bundle=selected.has('usefulElement')?buildSynthesisBundle({...args,birth:birthContext,policy:USEFUL_ELEMENT_SYNTHESIS_VERSION},{provider}):null;
 const modules={};
 for(const name of names){
  if(!selected.has(name))continue;
  switch(name){
   case 'natal': {
    const observation=provider.observation(chart);
    const result={structure:analyzeNatalStructure(args),context:observation.context(),relations:observation.relations()};
    modules.natal=envelope('natal-observations-v1',result,completeHour?'observed':'partial');
    break;
   }
   case 'strength':modules.strength=envelope(MULTIAXIS_V4_VERSION,evaluateSeasonRobustness({...args,policy:MULTIAXIS_V4_VERSION},provider.standard,provider.neutral));break;
   case 'pattern':modules.pattern=envelope(PATTERN_OUTCOME_V10_VERSION,bundle?.pattern??buildOutcomeV10({...args,policy:PATTERN_OUTCOME_V10_VERSION},provider,birthContext).result);break;
   case 'usefulElement':modules.usefulElement=envelope(USEFUL_ELEMENT_SYNTHESIS_VERSION,bundle.result);break;
   case 'shinsal':modules.shinsal=envelope(SHINSAL_VERSION,analyzeShinsal({...args,policy:SHINSAL_VERSION}));break;
   case 'temporal': {
    const policy=input.temporal.policy===undefined?TEMPORAL_CONTEXT_VERSION:input.temporal.policy;
    const result=evaluateTemporalContext({chart,birth:policy==='temporal-context-v2'?birthContext:solarBirth,birthBasis:basis,target:input.temporal.target,gender:input.gender,policy});
    modules.temporal=envelope(policy,result);break;
   }
   case 'transit':modules.transit=envelope(USEFUL_ELEMENT_TRANSIT_V4_VERSION,analyzeUsefulElementTransitV4({...args,birth:birthContext,gender:input.gender,fromYear:input.transit.fromYear,toYear:input.transit.toYear,policy:USEFUL_ELEMENT_TRANSIT_V4_VERSION,daeunPolicy:'movement-minute-v6'}));break;
  }
 }
 return {version:SAJU_ANALYSIS_VERSION,metadata:{birthBasis:basis,completeHour,timezone:solarBirth.timezone,requestedModules:names.filter(m=>selected.has(m)),selectionAuthority:false},
  chart,modules,limitations:['traditional-observations-not-empirical-prediction','ordinary-chart-assumption','no-final-pattern-or-useful-element-selection',...(completeHour?[]:['missing-or-unsupported-hour']),...(basis==='provisional-chart'?['provisional-chart']:[])]};
}
