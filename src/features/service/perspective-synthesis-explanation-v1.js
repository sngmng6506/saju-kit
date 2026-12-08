import {SajuError} from '../../core/error.js';
import {buildMultiPerspectiveExplanation,MULTI_PERSPECTIVE_EXPLANATION_VERSION} from './multi-perspective-explanation-v1.js';
import {projectPerspectiveSynthesis} from './perspective-synthesis-v1.js';
import {compactPerspectiveSynthesis} from './perspective-compact-v1.js';
export const PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION='perspective-synthesis-explanation-v1-preview';
export function analyzePerspectiveSynthesisExplanation(input){return buildPerspectiveSynthesisExplanation(input);}
export function buildPerspectiveSynthesisExplanation(input,prepared=null){
 if(!input||input.policy!==PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION||input.target!==undefined)throw new SajuError('perspective-synthesis-explanation-input','원국 관점 종합 해설 정책을 확인해 주세요.');
 const result=buildMultiPerspectiveExplanation({...input,policy:MULTI_PERSPECTIVE_EXPLANATION_VERSION},prepared);
 const synthesis=compactPerspectiveSynthesis(result,projectPerspectiveSynthesis(result));
 return {...result,version:PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION,synthesis};
}
