import {SajuError} from '../../core/error.js';
import {analyzeCompoundExplanation,COMPOUND_EXPLANATION_VERSION} from './interpretation-synthesis-service-v1.js';
import {projectDomainCompound} from './domain-compound-index-v1.js';
export const DOMAIN_EXPLANATION_VERSION='domain-explanation-v1-preview';
export function analyzeDomainExplanation(input){
 if(!input||input.policy!==DOMAIN_EXPLANATION_VERSION)throw new SajuError('domain-explanation-policy','영역별 종합 해설 정책을 명시해야 합니다.');
 const envelope=analyzeCompoundExplanation({...input,policy:COMPOUND_EXPLANATION_VERSION});
 return {version:DOMAIN_EXPLANATION_VERSION,packet:envelope.packet,compound:envelope.compound,domainContext:projectDomainCompound(envelope)};
}
