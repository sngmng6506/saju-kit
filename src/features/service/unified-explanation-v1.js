import {analyzeNatalStructure} from '../../core/natal.js';
import {SajuError} from '../../core/error.js';
import {buildPerspectiveSynthesisExplanation,PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION} from './perspective-synthesis-explanation-v1.js';
import {buildTemporalTimeline,TEMPORAL_EXPLANATION_TIMELINE_VERSION} from './temporal-explanation-timeline-v1.js';
import {analyzeChartService,CHART_SERVICE_VERSION} from './chart-service-v1.js';
import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
export const UNIFIED_EXPLANATION_VERSION='unified-explanation-v1-preview';
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// Only equal values at the same path may be referenced to natal output.
// Never replace temporal auxiliary context with its natal counterpart by name.
export function analyzeUnifiedExplanation(input){return buildUnifiedExplanation(input,true);}
// Internal differential benchmark; never accept prepared state from public input.
export function buildUnifiedExplanation(input,reuse,sharedPreparation=null){
 if(!input||input.policy!==UNIFIED_EXPLANATION_VERSION||!input.birth||input.target!==undefined||(input.targets!==undefined&&(!Array.isArray(input.targets)||input.targets.length<1||input.targets.length>120)))throw new SajuError('unified-explanation-input','통합 해설 정책과 분석 시점을 확인해 주세요.');
 const {targets,...options}=input;
 const prepared=sharedPreparation??(reuse&&targets!==undefined?prepareChartKnowledge({...options,policy:CHART_KNOWLEDGE_VERSION},{captureMethods:true,captureCompound:true}):null);
 const natal=buildPerspectiveSynthesisExplanation({...options,policy:PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION},prepared);
 const chart=prepared?{pillars:structuredClone(prepared.saju.pillars),completeHour:prepared.saju.pillars.hour!==null,modules:{structure:analyzeNatalStructure({saju:prepared.saju})}}:analyzeChartService({birth:input.birth,birthBasis:input.birthBasis,include:['structure'],policy:CHART_SERVICE_VERSION});
 const temporal=targets===undefined?null:buildTemporalTimeline({...options,targets,policy:TEMPORAL_EXPLANATION_TIMELINE_VERSION},true,prepared);
 const natalReferences={packet:[],sections:[]};
 if(temporal){
  for(const [k,v] of Object.entries(temporal.shared.packet))if(Object.hasOwn(natal.packet,k)&&equal(natal.packet[k],v)){natalReferences.packet.push(k);delete temporal.shared.packet[k];}
  for(const k of ['compound','domainContext'])if(Object.hasOwn(temporal.shared,k)&&equal(natal[k],temporal.shared[k])){natalReferences.sections.push(k);delete temporal.shared[k];}
 }
 return {version:UNIFIED_EXPLANATION_VERSION,scope:'integrated-native-evidence',chart:{pillars:chart.pillars,completeHour:chart.completeHour,structure:chart.modules.structure},natal,temporal,natalReferences,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['same-path-exact-value-deduplication','temporal-references-require-natal-envelope','relative-perspectives-not-rebased-judgments','symbolic-context-not-event-prediction','no-semantic-or-empirical-validation']};
}
// Trusted same-request unified output only. Returns a detached V32 envelope.
export function restoreUnifiedTemporal(result){
 if(result?.version!==UNIFIED_EXPLANATION_VERSION)throw new SajuError('unified-explanation-result','통합 해설 결과를 확인해 주세요.');
 if(result.temporal===null)return null;
 const t=structuredClone(result.temporal);
 for(const k of result.natalReferences.packet)t.shared.packet[k]=structuredClone(result.natal.packet[k]);
 for(const k of result.natalReferences.sections)t.shared[k]=structuredClone(result.natal[k]);
 return t;
}
