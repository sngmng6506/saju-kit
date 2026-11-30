import {SajuError} from '../../core/error.js';
import {validateNatalPillars} from '../../core/natal.js';
import {shinsalRules,shinsalLabel,voidBranches} from './rules.js';
export const SHINSAL_VERSION='shinsal-observations-v1';
const POSITIONS=['year','month','day','hour'];
export function analyzeShinsal(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||input.policy!==SHINSAL_VERSION)throw new SajuError('shinsal-policy','신살 관측 정책을 명시해야 합니다.');
 if(!['verified-chart','provisional-chart'].includes(input.birthBasis))throw new SajuError('strength-birth-basis','원국 확정 여부를 명시해야 합니다.');
 const pillars=validateNatalPillars(input.saju),completeHour=pillars.hour!==null;
 const positions=POSITIONS.filter(p=>pillars[p]!==null);
 const meta={version:SHINSAL_VERSION,birthBasis:input.birthBasis,completeHour,selectionAuthority:false,effectsConfirmed:false,score:null,
 limitations:['traditional-correspondences-only','no-event-or-personality-prediction','no-strength-pattern-useful-element-effect','no-void-cancellation','source-conventions-not-universal','year-and-day-bases-not-independent-evidence']};
 if(input.birthBasis==='provisional-chart')return {...meta,status:'unavailable',observedPositions:[],missingPositions:POSITIONS.slice(),voidBranches:null,rules:[],observations:[]};
 const rules=shinsalRules(pillars).map(r=>{
  const targetPositions=r.positions??POSITIONS;
  const observedPositions=positions.filter(p=>targetPositions.includes(p));
  const missingPositions=targetPositions.filter(p=>!positions.includes(p));
  const matches=observedPositions.filter(p=>r.targets.includes(pillars[p][r.matchField]));
  return {...r,targets:[...r.targets],positions:[...targetPositions],observedPositions,missingPositions,matches,status:missingPositions.length?'partial':'observed'};
 });
 // A missing Baekho pillar must not imply that it was checked.
 const observations=rules.flatMap(r=>r.matches.map(position=>({id:r.id,label:shinsalLabel(r.id),aliases:r.id==='nyeonsal'?['도화살','함지']:[],ruleId:r.ruleId,basis:{position:r.basisPosition,field:r.basisField,value:r.basisValue},target:{position,field:r.matchField,value:pillars[position][r.matchField]},effectsConfirmed:false})));
 return {...meta,status:completeHour?'observed':'partial',observedPositions:positions,missingPositions:POSITIONS.filter(p=>!positions.includes(p)),voidBranches:voidBranches(pillars.day),rules,observations};
}
