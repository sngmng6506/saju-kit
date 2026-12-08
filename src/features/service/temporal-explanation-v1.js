import {SajuError} from '../../core/error.js';
import {buildDomainExplanation,DOMAIN_EXPLANATION_VERSION} from './domain-explanation-v1.js';
import {projectTemporalDomainContext} from './temporal-domain-context-v1.js';
import {linkTemporalDependencies} from './temporal-dependencies-v1.js';
import {linkTemporalAlternatives} from './temporal-alternatives-v1.js';
export const TEMPORAL_EXPLANATION_VERSION='temporal-explanation-v1-preview';
export function analyzeTemporalExplanation(input){return buildTemporalExplanation(input);}
export function buildTemporalExplanation(input,prepared=null){
 if(!input||input.policy!==TEMPORAL_EXPLANATION_VERSION||!input.target)throw new SajuError('temporal-explanation-input','운세 해설 정책과 분석 시점을 명시해야 합니다.');
 const {packet,compound,domainContext}=buildDomainExplanation({...input,policy:DOMAIN_EXPLANATION_VERSION},prepared);
 const view=projectTemporalDomainContext(packet);
 return {version:TEMPORAL_EXPLANATION_VERSION,packet,compound,domainContext,temporalContext:{...view,dependencies:linkTemporalDependencies(compound,view),alternatives:linkTemporalAlternatives(packet,compound,view)}};
}
