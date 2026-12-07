import {enumerateHourCandidates,HOUR_CANDIDATES_VERSION} from '../hour-exploration/hour-candidates-v1.js';
import {analyzeChartService,CHART_SERVICE_VERSION} from './chart-service-v1.js';
import {SajuError} from '../../core/error.js';
export const HYPOTHETICAL_CHART_VERSION='hypothetical-chart-v1-preview';
// Reconstruct a candidate from a date and an ID under the current calendar policy.
// Never accept client-provided pillars, judgment, or a survey score as evidence.
export function analyzeHypotheticalChart(input){
 if(!input||input.policy!==HYPOTHETICAL_CHART_VERSION||typeof input.candidateId!=='string')throw new SajuError('hypothetical-input','가설 명식 정책과 후보 ID를 확인해 주세요.');
 if(input.target!==undefined||input.gender!==undefined)throw new SajuError('hypothetical-temporal','가설 명식은 원국 해석만 지원합니다.');
 const enumeration=enumerateHourCandidates({birth:input.birth,policy:HOUR_CANDIDATES_VERSION});
 const c=enumeration.candidates.find(x=>x.id===input.candidateId);
 if(!c)throw new SajuError('hypothetical-candidate','현재 날짜와 역법 정책에서 지원되는 후보가 아닙니다.');
 const result=analyzeChartService({birth:{...input.birth,...c.representative},birthBasis:'verified-chart',policy:CHART_SERVICE_VERSION,include:input.include,detail:input.detail,domains:input.domains,conceptIds:input.conceptIds,detailConceptIds:input.detailConceptIds,topic:input.topic,kinshipConvention:input.kinshipConvention,relationshipTopic:input.relationshipTopic,referenceDetail:input.referenceDetail,referencePositions:input.referencePositions});
 const provenance={kind:'hypothetical-hour-candidate',candidateId:c.id,birthTimeVerified:false,calculationBasis:'fully-specified-hypothetical-chart',intervals:structuredClone(c.intervals)};
 // Verified-chart is an internal calculation gate only. It must not be exposed
 // as the user's birth basis, even when a consumer extracts a single module.
 const mark=x=>({...x,provenance:structuredClone(provenance),limitations:[...new Set([...(x.limitations??[]),'hypothetical-chart-not-verified-birth-time'])]});
 const modules=Object.fromEntries(Object.entries(result.modules).map(([id,v])=>[id,mark(id==='knowledge'?{...v,result:mark(v.result)}:id==='relationship'?{...v,sources:v.sources.map(s=>mark({...s,birthBasis:'hypothetical-chart'}))}:v)]));
 return {...result,version:HYPOTHETICAL_CHART_VERSION,birthBasis:'hypothetical-chart',provenance,modules,birthTimeVerified:false,limitations:[...result.limitations,'hypothetical-chart-not-verified-birth-time','representative-minute-not-actual-birth-time','natal-only-no-exact-temporal-transition']};
}
