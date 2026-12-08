import {SajuError} from '../../core/error.js';
import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
import {analyzeClimateUsefulElementV5,CLIMATE_V5_VERSION} from '../climate/requirement-review.js';
import {analyzeStemForceEvidence} from '../../core/stem-force.js';
import {observeRelativeForce} from '../../core/relative-force.js';
import {reviewFormationScope} from '../interpretation/formation-scope-v1.js';
import {observeSourceComparison} from './source-comparison-v1.js';
export const SOURCE_EXPLANATION_VERSION='source-explanation-v1-preview';
export function analyzeSourceExplanation(input){
 if(!input||input.policy!==SOURCE_EXPLANATION_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||input.target!==undefined||input.targets!==undefined)throw new SajuError('source-explanation-input','문헌별 원국 분석 정책과 출생 정보를 확인해 주세요.');
 const {policy,...options}=input;
 const prepared=prepareChartKnowledge({...options,policy:CHART_KNOWLEDGE_VERSION},{captureMethods:true,captureCompound:true});
 const shared={prepared};
 if(input.birthBasis==='verified-chart'&&prepared.saju.pillars.hour){
  shared.climate=analyzeClimateUsefulElementV5({saju:prepared.saju,birth:prepared.birth,birthBasis:input.birthBasis,policy:CLIMATE_V5_VERSION});
  shared.force=analyzeStemForceEvidence({saju:prepared.saju});
  shared.relative=observeRelativeForce(shared.force);
  shared.scope=reviewFormationScope({saju:prepared.saju,birthBasis:input.birthBasis});
 }
 const result=observeSourceComparison(options,shared);
 return {...result,version:SOURCE_EXPLANATION_VERSION,empiricallyValidated:false,limitations:[...result.limitations,'natal-only','partial-source-policies-not-complete-schools']};
}
