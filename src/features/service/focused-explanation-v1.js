import {SajuError} from '../../core/error.js';
import {getSaju} from '../../core/calendar.js';
import {analyzeInterpretationSynthesisService,INTERPRETATION_SYNTHESIS_SERVICE_VERSION} from './interpretation-synthesis-service-v1.js';
export const FOCUSED_EXPLANATION_VERSION='focused-explanation-v1-preview';
const domains=['wealth','career','social','relationships','disposition','learning'];
export const focusedExplanationTopics=Object.freeze(['overview','pattern','useful','temporal','shinsal','lifeStages','kinship','methods',...domains]);
const copy=structuredClone;
function options(input){
 const topics=input.topics??['overview'];
 if(!Array.isArray(topics)||!topics.length||topics.some(t=>!focusedExplanationTopics.includes(t))||new Set(topics).size!==topics.length)throw new SajuError('focused-explanation-topics','해설 주제를 확인해 주세요.');
 if(topics.includes('temporal')&&input.target===undefined)throw new SajuError('focused-explanation-target','시간축 해설에는 분석 시점이 필요합니다.');
 return topics;
}
export function analyzeFocusedExplanation(input){
 if(!input||input.policy!==FOCUSED_EXPLANATION_VERSION)throw new SajuError('focused-explanation-policy','질문별 해설 정책을 명시해 주세요.');
 const topics=options(input);
 const p=analyzeInterpretationSynthesisService({...input,detail:'summary',policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION});
 return projectFocusedExplanation(p,topics,getSaju(input.birth).pillars);
}
// Same-request projection: do not infer domain or select a new useful element.
// All structural witnesses and competing objectives remain in core.
export function projectFocusedExplanation(p,topics,pillars){
 const restricted=p.status==='restricted',m=p.methodReview,a=p.auxiliary,t=p.temporal;
 const requested=domains.filter(d=>topics.includes(d));
 // Overview provides compact domain headings, not six repeated actor inventories.
 const summaries=topics.includes('overview')?Object.entries(p.domains?.domains??{}).map(([id,d])=>({id,label:d.label,status:d.status,scope:d.scope,meaning:d.meaning})):null;
 const selectedDomains=Object.fromEntries(requested.filter(d=>p.domains?.domains[d]).map(d=>[d,p.domains.domains[d]]));
 const methods=m?{scope:m.scope,methods:m.methods,strengthComparison:m.strengthComparison,selectionGate:m.selectionGate,priorityClauses:m.priorityClauses,methodOrder:null,actualImpact:null,
  // Never discard an unselected candidate or branch. Keep all scenario
  // dependencies, contacts and rows with adverse/support or nonpattern context.
  scenarios:m.scenarios.map(q=>({...q,elements:topics.includes('methods')?q.elements:q.elements.filter(e=>e.contexts.length||e.patternAdverseRouteIds.length||e.patternSupportRouteIds.length||e.reviewRequired||e.nativePreferenceMatch)})),
  inventory:topics.includes('methods')?m.inventory:null,
  emptyElementRowsOmitted:!topics.includes('methods')}:null;
 const wantsStar=topics.includes('shinsal'),wantsStage=topics.includes('lifeStages'),wantsKin=topics.includes('kinship')||topics.includes('relationships');
 const auxiliary=a&&(wantsStar||wantsStage||wantsKin)?{scope:a.scope,status:a.status,actors:a.actors,palaces:a.palaces,shinsal:wantsStar?a.shinsal:null,lifeStages:wantsStage?a.lifeStages:null,kinship:wantsKin?a.kinship:null,
 links:wantsStar?a.links.map(l=>({...l,stageCellIds:wantsStage?l.stageCellIds:[],kinship:wantsKin?l.kinship:[]})):null,
 omittedLinkContexts:{lifeStages:!wantsStage,kinship:!wantsKin},limitations:a.limitations}:null;
 // Transit evidence remains distinct from natal evidence. Auxiliary transit
 // references must be supplied with their natal dictionaries when requested.
 const temporal=t?{status:t.status,knowledge:t.knowledge,calendar:t.calendar,daeun:t.daeun,layers:t.layers,arrivals:t.arrivals,arrivalRoles:t.arrivalRoles,
 stageCells:wantsStage?t.stageCells:null,starGroups:wantsStar?t.starGroups:null,actualImpact:null,limitations:t.limitations}:null;
 const core={judgment:p.judgment,units:p.units,routes:p.routes,objectives:p.objectives,actors:p.actors,conflictReview:p.conflictReview,recoveryLinks:p.recoveryLinks,conditions:p.conditions,special:p.special,alternatives:p.alternatives,priority:p.priority};
 return copy({version:FOCUSED_EXPLANATION_VERSION,sourceVersion:p.version,topics,status:p.status,judgmentStatus:p.judgmentStatus,pillars,core,methods:restricted?null:methods,
 domains:restricted?null:{summaries,selected:selectedDomains,omitted:domains.filter(d=>!requested.includes(d))},auxiliary:restricted?null:auxiliary,temporal:restricted?null:temporal,
 coverage:{core:'preserved',methodDetail:topics.includes('methods')?'full':'context-bearing-rows',auxiliary:{shinsal:wantsStar,lifeStages:wantsStage,kinship:wantsKin},omissionMeaning:'not-requested-not-absent'},
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:[...p.limitations,'topic-projection-not-new-judgment','omitted-context-not-negative-evidence','payload-reduction-not-compute-reduction','semantic-quality-not-evaluated']});
}
