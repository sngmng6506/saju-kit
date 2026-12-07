import {getSaju} from '../../src/core/calendar.js';
import {SajuError} from '../../src/core/error.js';
import {analyzeDomainJudgment,DOMAIN_JUDGMENT_VERSION} from './traditional-judgment-v11-5.mjs';
import {analyzeTemporalJudgment,TEMPORAL_JUDGMENT_VERSION} from './traditional-judgment-v11-6.mjs';
import {compactInterpretation} from './interpretation-packet-v1.mjs';
import {summarizeInterpretation} from './interpretation-summary-v1.mjs';
export const INTERPRETATION_VERSION='traditional-interpretation-v1-preview';
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export function analyzeInterpretation(input){
 if(!record(input)||input.policy!==INTERPRETATION_VERSION||!record(input.birth))throw new SajuError('interpretation-input','해석 정책과 출생 정보가 필요합니다.');
 const detail=input.detail===undefined?'summary':input.detail;
 if(!['summary','compact','full'].includes(detail))throw new SajuError('interpretation-detail','지원하지 않는 출력 수준입니다.');
 if(!['verified-chart','provisional-chart'].includes(input.birthBasis))throw new SajuError('strength-birth-basis','원국 확정 여부를 명시해야 합니다.');
 if(input.target!==undefined&&!record(input.target))throw new SajuError('temporal-input','분석 대상 시각을 확인해 주세요.');
 if(input.gender!=null&&!['남','여'].includes(input.gender))throw new SajuError('gender','대운 계산 구분이 올바르지 않습니다.');
 const b=input.birth,birth={y:b.y,m:b.m,d:b.d,hh:b.hh,mm:b.mm,calendar:b.calendar,leapMonth:b.leapMonth,timezone:b.timezone,options:b.options};
 let result;
 if(input.target!==undefined)result=analyzeTemporalJudgment({birth,birthBasis:input.birthBasis,target:input.target,gender:input.gender,policy:TEMPORAL_JUDGMENT_VERSION});
 else {
  const saju=getSaju(birth);
  const solarBirth={...saju.solar,hh:birth.hh??null,mm:birth.mm??null,calendar:'solar',timezone:birth.timezone??'Asia/Seoul'};
  result=analyzeDomainJudgment({saju,birth:solarBirth,birthBasis:input.birthBasis,policy:DOMAIN_JUDGMENT_VERSION});
 }
 const compact=detail==='full'?null:compactInterpretation(result);
 return {version:INTERPRETATION_VERSION,detail,scope:input.target===undefined?'natal':'temporal',status:result.status,result:detail==='full'?result:detail==='compact'?compact:summarizeInterpretation(compact)};
}
