import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {evaluateTemporalContext,TEMPORAL_CONTEXT_VERSION} from '../../features/transit/temporal-context.js';
import {buildDomainJudgment,DOMAIN_JUDGMENT_VERSION} from './traditional-judgment-v11-5.js';
import {projectTemporalDomains} from './temporal-domain-summary-v1.js';
import {projectTemporalSpecialFormation} from './temporal-special-formation-v1.js';
import {projectTemporalNewRoutes} from './temporal-new-routes-v1.js';
import {projectTemporalMechanismChanges} from './temporal-mechanism-change-v1.js';
import {projectTemporalRoleInteractions} from './temporal-role-interactions-v1.js';
import {projectTemporalRoleArrivals} from './temporal-role-arrivals-v1.js';

export const TEMPORAL_JUDGMENT_VERSION='traditional-judgment-v11.6-preview';
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);

// Calendar and natal judgment share a single internally constructed chart.
// Do not accept independent caller-supplied pillars or natal evidence.
export function analyzeTemporalJudgment(input){
 if(!record(input)||input.policy!==TEMPORAL_JUDGMENT_VERSION||!record(input.birth))throw new SajuError('temporal-input','시간축 해석 정책과 출생 정보가 필요합니다.');
 const b=input.birth;
 const chart=getSaju(b);
 const birth={...chart.solar,hh:b.hh??null,mm:b.mm??null,calendar:'solar',timezone:b.timezone??'Asia/Seoul'};
 const domainBundle=buildDomainJudgment({saju:chart,birth,birthBasis:input.birthBasis,policy:DOMAIN_JUDGMENT_VERSION});
 return projectTemporalBundle({chart,birth,birthBasis:input.birthBasis,target:input.target,gender:input.gender,domainBundle});
}
// Internal only: share a chart and its own natal bundle within a request.
export function projectTemporalBundle({chart,birth,birthBasis,target,gender,domainBundle}){
 const temporal=evaluateTemporalContext({chart,birth,birthBasis,target,gender,policy:TEMPORAL_CONTEXT_VERSION});
 return projectTemporalJudgmentFromContext({chart,temporal,domainBundle});
}
// Request-owned context only. All downstream observations share its selected band.
export function projectTemporalJudgmentFromContext({chart,temporal,domainBundle}){
 const {result:natal,anchorBindings}=domainBundle;
 const arrivals=natal.status==='unavailable'||natal.status==='partial'?[]:projectTemporalRoleArrivals(natal.packet,temporal,chart.pillars.day.stem);
 const interactions=projectTemporalRoleInteractions(natal,temporal,arrivals);
 const mechanismChanges=projectTemporalMechanismChanges(natal,arrivals,interactions);
 const newRoutes=projectTemporalNewRoutes(natal,chart,arrivals,anchorBindings);
 const specialFormation=projectTemporalSpecialFormation(natal.packet,arrivals,interactions);
 const domains=projectTemporalDomains(natal,{arrivals,mechanismChanges,newRoutes,specialFormation});
 const o=temporal.observations;
 return {version:TEMPORAL_JUDGMENT_VERSION,status:temporal.status==='unavailable'||natal.status==='unavailable'?'unavailable':temporal.status==='partial'||natal.status==='partial'?'partial':'diagnostic',
  natal,temporal:{status:temporal.status,calendar:temporal.calendar,daeun:{status:temporal.daeun.status,reason:temporal.daeun.reason},arrivals,interactions,mechanismChanges,newRoutes,specialFormation,domains,
   pairs:o?structuredClone(o.pairs):[],groups:o?structuredClone(o.groups):null,actualImpact:null},
  empiricallyValidated:false,independentlyValidated:false,limitations:['natal-role-match-not-effective-impact','mechanism-change-candidates-not-confirmed-formation-change','no-temporal-score-or-event-prediction',...(temporal.version==='temporal-context-v2'?['calendar-month-transition-convention-not-empirical']:['no-exact-daeun-transition'])]};
}
