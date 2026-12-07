import {SajuError} from '../../core/error.js';
import {getSaju} from '../../core/calendar.js';
import {analyzeInterpretationSynthesisService,INTERPRETATION_SYNTHESIS_SERVICE_VERSION} from './interpretation-synthesis-service-v1.js';
import {focusedExplanationTopics,projectFocusedExplanation} from './focused-explanation-v1.js';

export const PREPARED_INTERPRETATION_VERSION='prepared-interpretation-v1-preview';

// Caller-owned capability. No global cache, serializable token, persistent
// store, cross-session lookup or mutable source packet is exposed.
export function prepareInterpretation(input){
 if(!input||input.policy!==PREPARED_INTERPRETATION_VERSION||!input.birth)throw new SajuError('prepared-interpretation-input','명식 준비 정책과 출생 정보를 확인해 주세요.');
 if(Object.hasOwn(input,'topics'))throw new SajuError('prepared-interpretation-topics','해설 주제는 explain 호출에서 지정해 주세요.');
 const request=structuredClone(input);
 const hasTarget=request.target!==undefined;
 let packet=analyzeInterpretationSynthesisService({...request,policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION,detail:'summary'});
 let pillars=getSaju(request.birth).pillars;
 let disposed=false;
 const handle={
  version:PREPARED_INTERPRETATION_VERSION,
  get disposed(){return disposed;},
  get hasTarget(){return hasTarget;},
  explain(topics=['overview']){
   if(disposed)throw new SajuError('prepared-interpretation-disposed','종료된 명식 분석입니다.');
   if(!Array.isArray(topics)||!topics.length||topics.some(t=>!focusedExplanationTopics.includes(t))||new Set(topics).size!==topics.length)throw new SajuError('focused-explanation-topics','해설 주제를 확인해 주세요.');
   if(topics.includes('temporal')&&!hasTarget)throw new SajuError('focused-explanation-target','시간축 해설에는 분석 시점이 필요합니다.');
   return projectFocusedExplanation(packet,topics,pillars);
  },
  dispose(){packet=null;pillars=null;disposed=true;}
 };
 // Do not allow serialization of the handle as a transport credential.
 Object.defineProperty(handle,'toJSON',{value(){throw new SajuError('prepared-interpretation-serialization','준비된 명식 분석은 직렬화할 수 없습니다.');}});
 return Object.freeze(handle);
}
