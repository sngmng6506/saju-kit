import {projectReferenceService} from '../reference/reference-service-v1.js';
import {SajuError} from '../../core/error.js';
import {analyzeChartService,CHART_SERVICE_VERSION} from './chart-service-v1.js';
import {buildDomainExplanation,DOMAIN_EXPLANATION_VERSION} from './domain-explanation-v1.js';
import {projectReferenceRouteContext} from './multi-perspective-route-v1.js';
import {projectReferenceFunctionalContext} from './multi-perspective-functional-v1.js';
export const MULTI_PERSPECTIVE_EXPLANATION_VERSION='multi-perspective-explanation-v1-preview';
export function analyzeMultiPerspectiveExplanation(input){return buildMultiPerspectiveExplanation(input);}
export function buildMultiPerspectiveExplanation(input,prepared=null){
 if(!input||input.policy!==MULTI_PERSPECTIVE_EXPLANATION_VERSION||!input.birth||input.target!==undefined)throw new SajuError('multi-perspective-explanation-input','원국 다중 관점 해설 정책과 출생 정보를 확인해 주세요.');
 const reference=prepared?projectReferenceService(prepared.saju,{birthBasis:input.birthBasis,referencePositions:input.referencePositions,detail:input.referenceDetail,convention:input.kinshipConvention}):analyzeChartService({birth:input.birth,birthBasis:input.birthBasis,referencePositions:input.referencePositions,referenceDetail:input.referenceDetail,kinshipConvention:input.kinshipConvention,include:['reference'],policy:CHART_SERVICE_VERSION}).modules.reference;
 const {packet,compound,domainContext}=buildDomainExplanation({...input,policy:DOMAIN_EXPLANATION_VERSION},prepared);
 const routeContext=projectReferenceRouteContext(packet,reference);
 const functionalContext=projectReferenceFunctionalContext(packet,reference,routeContext);
 return {version:MULTI_PERSPECTIVE_EXPLANATION_VERSION,packet,compound,domainContext,reference,routeContext,functionalContext};
}
