import {analyzePillarImagery,projectPillarImagery,PILLAR_IMAGERY_VERSION} from './imagery-pillar-v1.js';
import {getMangpaiGroundingPolicy} from './mangpai-grounding-v1.js';
import {SajuError} from '../../core/error.js';

export const IMAGERY_RELATIONS_VERSION='imagery-relations-v1-preview';
export const MANGPAI_IMAGERY_CONVENTION='mangpai-imagery-clues-v1';
function options(input){
 if(!input||input.policy!==IMAGERY_RELATIONS_VERSION||input.convention!==MANGPAI_IMAGERY_CONVENTION||input.target!==undefined||input.targets!==undefined)throw new SajuError('imagery-relations-input','물상 관계 정책과 분석 범위를 확인해 주세요.');
 return {policy:PILLAR_IMAGERY_VERSION,convention:'sanming-classical-symbols-v1',positions:input.positions};
}
export function analyzeImageryRelations(input){return build(analyzePillarImagery({...options(input),birth:input.birth,birthBasis:input.birthBasis}));}
export function projectImageryRelations(result,input){return build(projectPillarImagery(result,options(input)));}
function build(imagery){
 const {lu,halfLu,sources}=getMangpaiGroundingPolicy();
 const slots=imagery.slots.filter(s=>s.available).map(s=>({...s,entry:imagery.entries.find(e=>e.id===s.pillarId)}));
 const carrying=slots.filter(s=>s.entry.surface.composition==='stem-generates-seat').map(s=>({
  position:s.position,pillarId:s.pillarId,stemActorId:s.stemActorId,branchKnowledgeId:s.entry.branchKnowledgeId,
  nativeRelation:s.entry.surface.relation,review:['병진','병술'].includes(s.entry.pillar.text)?'exception-review':'structural-clue',
  dayConnection:'not-evaluated',actualCarrying:null
 }));
 const substitution=slots.flatMap(s=>slots.flatMap(t=>{
  const stem=s.entry.pillar.stem,branch=t.entry.pillar.branch;
  const kind=lu[stem]===branch?'full-lu':halfLu[stem]===branch?'half-lu':null;
  return kind?[{stemActorId:s.stemActorId,stemPosition:s.position,branchPosition:t.position,branchKnowledgeId:t.entry.branchKnowledgeId,kind,ownPillar:s.position===t.position,actualSubstitution:null}]:[];
 }));
 return {version:IMAGERY_RELATIONS_VERSION,convention:MANGPAI_IMAGERY_CONVENTION,status:imagery.status,completeHour:imagery.completeHour,imagery,carrying,substitution,sourcePolicy:{groundingSources:sources,carryingBasis:'editorial-native-generation-screen',sourceEditionVerified:false},selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['carrying-screen-not-attested-rule-application','day-connection-not-evaluated','lu-correspondence-not-symbolic-identity','half-lu-not-full-lu','selection-not-negative-evidence','no-composite-or-personal-prediction']};
}
