import {SajuError} from '../../core/error.js';
import {createFormationExplanationSession,FORMATION_EXPLANATION_SESSION_VERSION} from './formation-explanation-session-v1.js';
import {analyzeStemReadingEvidence,STEM_READING_EVIDENCE_VERSION} from './stem-reading-evidence-v1.js';
import {analyzeCrossSchoolSynthesis,CROSS_SCHOOL_SYNTHESIS_VERSION} from './cross-school-synthesis-v1.js';
import {projectCrossSchoolReadingEvidence,CROSS_SCHOOL_READING_EVIDENCE_VERSION} from './cross-school-reading-evidence-v1.js';
import {MANGPAI_CONVENTION} from './mangpai-foundation-v1.js';
import {BODY_USE_CONVENTION} from './body-use-v1.js';
import {FLOW_ORIENTATION_CONVENTION} from './flow-orientation-v1.js';
import {MANGPAI_IMAGERY_CONVENTION} from './imagery-relations-v1.js';
import {VIRTUAL_BRANCHES_CONVENTION} from './virtual-branches-v1.js';
import {PALACE_STARS_CONVENTION} from './palace-stars-v1.js';
import {buildUnifiedReadingPacket,validateUnifiedReadingResponse} from './unified-reading-packet-v1.js';
import {reviewBodyUseTransition} from './body-use-transition-v1.js';
export const UNIFIED_READING_SESSION_VERSION='unified-reading-session-v1-preview';
const bad=()=>new SajuError('unified-reading-session-input','종합 해설 세션 입력을 확인해 주세요.');
const shape=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k));
export function createUnifiedReadingSession(input){
 if(!shape(input,['policy','analysis','includeBodyUse'])||input.policy!==UNIFIED_READING_SESSION_VERSION||!shape(input.analysis,['birth','birthBasis','gender','targets','transitLayers'])||input.includeBodyUse!==undefined&&typeof input.includeBodyUse!=='boolean')throw bad();
 const analysis=structuredClone(input.analysis),native=createFormationExplanationSession({policy:FORMATION_EXPLANATION_SESSION_VERSION,analysis,includeBodyUse:input.includeBodyUse??false});
 function prepare(query){
  if(!shape(query,['frameIndex','candidateId','activeLayers','selection','assumptions','language','maxDetailRoutes','includeLatent','includeConditional','includeBodyUseTransition','referencePositions','modules'])||query.selection?.mangpai!==undefined||['includeLatent','includeConditional','includeBodyUseTransition'].some(k=>query[k]!==undefined&&typeof query[k]!=='boolean'))throw bad();
  const {referencePositions,modules,includeConditional,includeBodyUseTransition,...q}=structuredClone(query);
  const index=native.listCandidates({frameIndex:q.frameIndex,...(q.activeLayers===undefined?{}:{activeLayers:q.activeLayers})});
  const prepared=native.prepareReading(q),formation=prepared.evidence,summary=formation.primaryEvidence.summary;
  let stem=null,cross=null,transition=null;
  if(formation.status!=='restricted'&&summary.state!=='restricted'){
   const active=summary.activeLayers,shared={birth:analysis.birth,birthBasis:analysis.birthBasis,gender:analysis.gender,...(active.length?{targets:[summary.target],transitLayers:active}:{})};
   stem=analyzeStemReadingEvidence({...shared,policy:STEM_READING_EVIDENCE_VERSION,referencePositions,includeConditional:includeConditional??false,includeLatent:q.includeLatent??false});
   if(includeBodyUseTransition)transition=reviewBodyUseTransition(stem);
   const full=analyzeCrossSchoolSynthesis({...shared,policy:CROSS_SCHOOL_SYNTHESIS_VERSION,mangpaiConvention:MANGPAI_CONVENTION,bodyUseConvention:BODY_USE_CONVENTION,flowConvention:FLOW_ORIENTATION_CONVENTION,partition:'day-only',imageryConvention:MANGPAI_IMAGERY_CONVENTION,virtualConvention:VIRTUAL_BRANCHES_CONVENTION,palaceConvention:PALACE_STARS_CONVENTION});
   cross=projectCrossSchoolReadingEvidence(full,{policy:CROSS_SCHOOL_READING_EVIDENCE_VERSION,modules,includeLatent:q.includeLatent??false});
  }
  const packet=buildUnifiedReadingPacket(formation,index,stem,cross,transition),trusted=structuredClone(packet);
  return {packet,validate:response=>validateUnifiedReadingResponse(trusted,response,prepared.validateStatements),
   renderFormationKo:response=>prepared.renderKo(response)};
 }
 return Object.freeze({version:UNIFIED_READING_SESSION_VERSION,status:native.status,frameCount:native.frameCount,completeHour:native.completeHour,
  listCandidates:native.listCandidates,listObjectives:native.listObjectives,prepare,selectionAuthority:false,actualOutcome:null});
}
