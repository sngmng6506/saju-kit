import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {buildWholeChartJudgment,WHOLE_CHART_VERSION} from './traditional-judgment-v11-4.js';
import {projectPatternKnowledge} from './pattern-knowledge-v1.js';
import {projectTenGodKnowledge} from './ten-god-knowledge-v1.js';
import {projectUsefulRoleKnowledge} from './useful-role-knowledge-v1.js';
import {projectMechanismKnowledge} from './mechanism-knowledge-v1.js';
import {projectDomainKnowledge} from './domain-knowledge-v1.js';
import {projectTemporalBundle} from './traditional-judgment-v11-6.js';
import {projectDomainBundle} from './traditional-judgment-v11-5.js';
import {projectTemporalKnowledge} from './temporal-knowledge-v1.js';
import {projectChartProfile} from './chart-profile-v1.js';
export const CHART_KNOWLEDGE_VERSION='chart-knowledge-v12-preview';
// Separate additive policy; no changes to V11 public results.
export function analyzeChartKnowledge(input){return buildChartKnowledge(input).knowledge;}
// Internal only: return the request-owned chart for education projections.
export function prepareChartKnowledge(input,{captureMethods=false,captureCompound=false,captureFormationScope=false}={}){
 if(!input||input.policy!==CHART_KNOWLEDGE_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw new SajuError('knowledge-input','해석 지식 정책과 출생 정보가 필요합니다.');
 const b=input.birth;
 const saju=getSaju({y:b.y,m:b.m,d:b.d,hh:b.hh,mm:b.mm,calendar:b.calendar,leapMonth:b.leapMonth,timezone:b.timezone,options:b.options});
 const birth={...saju.solar,hh:b.hh??null,mm:b.mm??null,calendar:'solar',timezone:b.timezone??'Asia/Seoul',...(b.period!=null?{period:structuredClone(b.period)}:{})};
 const bundle=buildWholeChartJudgment({saju,birth,birthBasis:input.birthBasis,policy:WHOLE_CHART_VERSION},{captureMethods,captureCompound,captureFormationScope});
 const {result,routes,roles,functionalReadings}=bundle;
 const mechanismKnowledge=projectMechanismKnowledge(result.packet,routes,functionalReadings,roles,result.status);
 const knowledge={version:CHART_KNOWLEDGE_VERSION,status:result.status,judgment:result.packet,patternKnowledge:projectPatternKnowledge(result.packet,routes),tenGodKnowledge:projectTenGodKnowledge(result.packet,roles,result.status),usefulRoleKnowledge:projectUsefulRoleKnowledge(result.packet,roles,routes,result.status,saju.pillars.day.stem),mechanismKnowledge,temporalKnowledge:null,domainKnowledge:projectDomainKnowledge(result,roles,mechanismKnowledge),empiricallyValidated:false,independentlyValidated:false,limitations:[...result.limitations,'knowledge-is-traditional-symbolic-description']};
 return {saju,birth,bundle,knowledge,captureMethods,captureCompound};
}

// Request-local prepared evidence only. No public caller can inject a bundle.
// Clone per projection so no returned frame aliases another frame's evidence.
export function projectPreparedChartKnowledge(prepared,input){
 const {saju,birth,bundle,knowledge:base,captureMethods,captureCompound}=structuredClone(prepared);
 const temporalKnowledge=input.target===undefined?null:projectTemporalKnowledge(projectTemporalBundle({chart:saju,birth,birthBasis:input.birthBasis,target:input.target,gender:input.gender,domainBundle:projectDomainBundle(bundle)}));
 const knowledge={...base,temporalKnowledge};
 return {saju,...(captureCompound?{compoundEvidence:bundle.compoundEvidence}:{}),...(captureMethods?{methodEvidence:bundle.methodEvidence}:{}),knowledge:{...knowledge,profile:projectChartProfile(knowledge)}};
}
export function buildChartKnowledge(input,options){
 return projectPreparedChartKnowledge(prepareChartKnowledge(input,options),input);
}

