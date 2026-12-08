import {SajuError} from '../../core/error.js';
import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
import {analyzePalaceKinshipTemporal} from './palace-kinship-temporal-v1.js';
export const PALACE_EXPLANATION_VERSION='palace-explanation-v1-preview';
export function analyzePalaceExplanation(input){
 if(!input||input.policy!==PALACE_EXPLANATION_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||input.target!==undefined||(input.targets!==undefined&&(!Array.isArray(input.targets)||input.targets.length<1||input.targets.length>120)))throw new SajuError('palace-explanation-input','궁위 해설 정책과 출생 정보 및 분석 시점을 확인해 주세요.');
 if(input.convention!==undefined&&input.kinshipConvention!==undefined&&input.convention!==input.kinshipConvention)throw new SajuError('palace-kinship-convention','육친 배속 관례를 일치시켜 주세요.');
 const {policy,...options}=input;
 const convention=input.convention??input.kinshipConvention;
 const normalized={...options,convention,kinshipConvention:convention};
 const prepared=prepareChartKnowledge({...normalized,policy:CHART_KNOWLEDGE_VERSION},{captureMethods:true,captureCompound:true});
 const r=analyzePalaceKinshipTemporal(normalized,prepared);
 // Flatten the research envelopes, retaining each reference namespace.
 const {relations, ...kinship}=r.natal;
 const {functional,...relationContext}=relations;
 const {unified,...palaceContext}=functional;
 return {version:PALACE_EXPLANATION_VERSION,status:r.status,unified,palaceContext,relationContext,kinship,temporalContext:{frames:r.frames,transitions:r.transitions,limitations:r.limitations},selectionAuthority:false,empiricallyValidated:false,actualImpact:null,limitations:['same-request-native-preparation','symbolic-palace-not-person','ordinary-route-temporal-scope','no-new-judgment-or-event-prediction']};
}
