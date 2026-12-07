import {validateNatalPillars} from '../../core/natal.js';
import {lifeStage,LIFE_STAGE_VERSION} from '../../core/root-dynamics.js';
import {SajuError} from '../../core/error.js';

export const LIFE_STAGE_MATRIX_VERSION='life-stage-matrix-v1-preview';
const positions=['year','month','day','hour'];

export function analyzeLifeStageMatrix(input){
 if(!input||input.policy!==LIFE_STAGE_MATRIX_VERSION||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw new SajuError('life-stage-policy','십이운성 관측 정책과 출생 근거를 확인해 주세요.');
 const pillars=validateNatalPillars(input.saju),completeHour=pillars.hour!==null;
 const base={version:LIFE_STAGE_MATRIX_VERSION,lifeStageBasis:LIFE_STAGE_VERSION,completeHour,canonicalReference:'day',selectionAuthority:false,effectsConfirmed:false,empiricallyValidated:false,limitations:['traditional-cycle-correspondence-only','non-day-reference-is-relative-projection','own-pillar-and-day-reference-not-independent-evidence','earth-follows-fire-convention','no-strength-or-auspiciousness-inference']};
 if(input.birthBasis==='provisional-chart')return {...base,status:'restricted',observedPositions:[],missingPositions:[...positions],references:[],dayRelative:[],ownPillar:[]};
 const observedPositions=positions.filter(p=>pillars[p]!==null);
 const missingPositions=positions.filter(p=>pillars[p]===null);
 const references=positions.map(position=>{
  const p=pillars[position];
  if(!p)return {position,available:false,anchorId:null,stem:null,relations:[]};
  return {position,available:true,anchorId:'visible:'+position,stem:p.stem,relations:observedPositions.map(targetPosition=>({
   id:JSON.stringify([position,targetPosition]),targetPosition,branch:pillars[targetPosition].branch,stage:lifeStage(p.stem,pillars[targetPosition].branch),samePillar:position===targetPosition,canonical:position==='day',effective:null
  }))};
 });
 // The two views reference the same matrix cells, rather than adding evidence.
 const dayRelative=references.find(r=>r.position==='day').relations.map(x=>x.id);
 const ownPillar=references.flatMap(r=>r.relations.filter(x=>x.samePillar).map(x=>x.id));
 return {...base,status:completeHour?'diagnostic':'partial',observedPositions,missingPositions,references,dayRelative,ownPillar};
}
