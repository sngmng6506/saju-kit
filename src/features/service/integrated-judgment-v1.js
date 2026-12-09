import {selectPatternTransitEvidence} from './pattern-transit-conditions-v1.js';
import {projectPatternFlowEvidence} from './pattern-flow-evidence-v1.js';
import {projectPatternBodyUseEvidence} from './pattern-body-use-evidence-v1.js';
import {projectPatternMangpaiEvidence} from './pattern-mangpai-evidence-v1.js';
import {analyzeInterpretationConflicts,INTERPRETATION_CONFLICT_VERSION} from './interpretation-conflict-v1.js';
import {FLOW_ORIENTATION_CONVENTION} from './flow-orientation-v1.js';
import {BODY_USE_CONVENTION} from './body-use-v1.js';
import {MANGPAI_CONVENTION} from './mangpai-foundation-v1.js';
import {SajuError} from '../../core/error.js';

export const INTEGRATED_JUDGMENT_VERSION='integrated-judgment-v1-preview';
const key=JSON.stringify;
const bad=()=>new SajuError('integrated-judgment-input','종합 분석 정책, 관례, 시점 또는 조회 조건을 확인해 주세요.');
const withoutPattern=({pattern,...rest})=>rest;
export function analyzeIntegratedJudgment(input){
 if(!input||input.policy!==INTEGRATED_JUDGMENT_VERSION||input.flowConvention!==FLOW_ORIENTATION_CONVENTION||input.bodyUseConvention!==BODY_USE_CONVENTION||input.mangpaiConvention!==MANGPAI_CONVENTION||!['day-only','day-hour'].includes(input.partition)||input.target!==undefined)throw bad();
 const {birth,birthBasis,targets,gender,transitLayers,partition,contextIds}=input;
 const shared={birth,birthBasis,targets,gender,transitLayers};
 const {pattern,strengthUseful,...conflict}=analyzeInterpretationConflicts({...shared,policy:INTERPRETATION_CONFLICT_VERSION});
 // Reuse the actual request-local pattern; never accept supplied evidence.
 const flow=withoutPattern(projectPatternFlowEvidence({...shared,convention:input.flowConvention},pattern));
 const bodyUse=withoutPattern(projectPatternBodyUseEvidence({...shared,contextIds,convention:input.bodyUseConvention},pattern));
 const mangpai=withoutPattern(projectPatternMangpaiEvidence({...shared,partition,convention:input.mangpaiConvention},pattern));
 const modules={flow,bodyUse,mangpai,conflict};
 const status=pattern.status==='restricted'?'restricted':[strengthUseful,...Object.values(modules)].some(x=>x.status!=='diagnostic')?'partial':'diagnostic';
 return {version:INTEGRATED_JUDGMENT_VERSION,status,completeHour:pattern.completeHour,pattern,strengthUseful,modules,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['shared-pattern-computed-once','shared-witness-not-independent-confirmation','native-method-roles-not-equivalent','natal-strength-premise-only','no-effective-judgment-or-final-useful-element','no-event-prediction']};
}
export function selectIntegratedJudgmentEvidence(result,query){
 if(result?.version!==INTEGRATED_JUDGMENT_VERSION||!query||typeof query!=='object'||Array.isArray(query)||Object.keys(query).some(k=>!['frameIndex','candidateId','includeScenarios','includeFlowPathIds'].includes(k)))throw bad();
 const {frameIndex,candidateId,includeScenarios=false,includeFlowPathIds=false}=query;
 if(typeof includeFlowPathIds!=='boolean')throw bad();
 const p=selectPatternTransitEvidence(result.pattern,{frameIndex,candidateId,includeScenarios});
 const m=result.modules;
 const sources=['flow','bodyUse','mangpai'];
 const indexes=Object.fromEntries(sources.map(name=>{
 const links=m[name].frames[frameIndex].links,map=new Map(links.map(l=>[l.id,l]));
 if(map.size!==links.length)throw Error('duplicate integrated witness link');
 return [name,map];
 }));
 const expected=new Set(result.pattern.frames[frameIndex].candidates.flatMap(c=>c.rules.flatMap(r=>r.witnesses.filter(w=>w.scope==='arrival-assisted').map(w=>key([c.candidateId,r.ruleId,w.id])))));
 for(const name of sources)if(indexes[name].size!==expected.size||[...expected].some(id=>!indexes[name].has(id)))throw Error('integrated witness coverage mismatch: '+name);
 const conflicts=new Map(m.conflict.frames[frameIndex].candidates.map(c=>[c.candidateId,c]));
 const candidates=p.candidates.map(c=>{
 const witnessLinks=c.rules.flatMap(r=>r.witnesses.filter(w=>w.scope==='arrival-assisted').map(w=>{
 const id=key([c.candidateId,r.ruleId,w.id]),f=indexes.flow.get(id),b=indexes.bodyUse.get(id),g=indexes.mangpai.get(id);
 for(const l of [f,b,g])if(l.kind!==r.kind||l.threatWitnessId!==w.threatWitnessId||key(l.requiredTransitLayers)!==key(w.requiredTransitLayers))throw Error('integrated witness metadata mismatch');
 const {pathIds,...flow}=f;
 return {id,ruleId:r.ruleId,witnessId:w.id,kind:r.kind,requiredTransitLayers:w.requiredTransitLayers,flow:{...flow,pathCount:pathIds.length,pathIds:includeFlowPathIds?pathIds:null},bodyUse:b,mangpai:g,independentEvidence:false,actualEffect:null};
 }));
 const conflict=conflicts.get(c.candidateId);
 if(!conflict)throw Error('integrated conflict candidate missing');
 return {candidateId:c.candidateId,witnessLinks,conflict,actualOutcome:null};
 });
 const {authority,...strengthUseful}=result.strengthUseful;
 // Supply source conditions once, not once per witness or direction.
 const climateSources=authority.sourceReview.candidates;
 const moduleStatuses={pattern:result.pattern.status,strengthUseful:result.strengthUseful.status,...Object.fromEntries(Object.entries(m).map(([name,x])=>[name,x.status]))};
 const frameStatuses=Object.fromEntries(Object.entries(m).map(([name,x])=>[name,x.frames[frameIndex].status]));
 return structuredClone({version:INTEGRATED_JUDGMENT_VERSION,query:{frameIndex,...(candidateId===undefined?{}:{candidateId}),includeScenarios,includeFlowPathIds},status:result.status==='restricted'?'restricted':p.status==='unavailable'?'unavailable':result.strengthUseful.status==='partial'||p.status==='partial'||Object.values(frameStatuses).some(s=>s!=='diagnostic')?'partial':'diagnostic',analysisStatus:result.status,completeHour:result.completeHour,target:p.target,pattern:p,strengthUseful,climateSources,candidates,moduleStatuses,frameStatuses,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:[...result.limitations,'frame-candidate-scoped','source-native-records-retained-in-full-result','path-count-is-not-evidence-count','null-path-ids-omitted-not-absent','unselected-records-not-negative-evidence','natal-only-witnesses-in-pattern-not-cross-links']});
}
