import {reviewHypotheticalRescues} from './hypothetical-rescue-context.mjs';
import {evaluateHypotheticalResiduals} from './hypothetical-residual-policy.mjs';
export {evaluateHypotheticalResiduals};
export function reviewHypotheticalResiduals({saju,request,sourceId,premises=[]}={}){
 const context=reviewHypotheticalRescues({saju,request});
 return {...evaluateHypotheticalResiduals({context,sourceId,premises}),context};
}
