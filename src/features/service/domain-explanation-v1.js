import {SajuError} from '../../core/error.js';
import {buildSynthesisService,INTERPRETATION_SYNTHESIS_SERVICE_VERSION} from './interpretation-synthesis-service-v1.js';
import {projectDomainCompound} from './domain-compound-index-v1.js';
export const DOMAIN_EXPLANATION_VERSION='domain-explanation-v1-preview';
export function analyzeDomainExplanation(input){return buildDomainExplanation(input);}
export function buildDomainExplanation(input,prepared=null){
 if(!input||input.policy!==DOMAIN_EXPLANATION_VERSION)throw new SajuError('domain-explanation-policy','영역별 종합 해설 정책을 명시해야 합니다.');
 const envelope=buildSynthesisService({...input,policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION},true,prepared);
 return {version:DOMAIN_EXPLANATION_VERSION,packet:envelope.packet,compound:envelope.compound,domainContext:projectDomainCompound(envelope)};
}
