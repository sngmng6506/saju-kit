import {getSaju} from '../../core/calendar.js';
import {validateNatalPillars,tenGodForStem} from '../../core/natal.js';
import {branchGroupDefinitions} from '../../core/relations.js';
import {branchRelationsV2} from '../../core/extended-relations.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {lookupXunVoid} from '../auxiliary/multi-gongmang-v1.js';
import {analyzeVirtualBranches,projectVirtualBranches,VIRTUAL_BRANCHES_VERSION,VIRTUAL_BRANCHES_CONVENTION} from './virtual-branches-v1.js';
import {SajuError} from '../../core/error.js';

export const VIRTUAL_GROUPS_VERSION='virtual-groups-v1-preview';
const positions=['year','month','day','hour'];
const bad=()=>new SajuError('virtual-groups-input','허자 합국 정책을 확인해 주세요.');
function options(input){
 if(!input||input.policy!==VIRTUAL_GROUPS_VERSION)throw bad();
 return {...input,policy:VIRTUAL_BRANCHES_VERSION};
}
export function analyzeVirtualGroups(input){
 const opts=options(input),base=analyzeVirtualBranches(opts);
 return build(base,getSaju(input.birth));
}
export function projectVirtualGroups(result,input){
 const base=projectVirtualBranches(result,options(input));
 return build(base,{pillars:result.modules.unified.chart.pillars});
}
function build(base,chart){
 const output={version:VIRTUAL_GROUPS_VERSION,convention:VIRTUAL_BRANCHES_CONVENTION,status:base.status,completeHour:base.completeHour,base,
 source:{work:'三命通會',section:'卷二 論支元三合',url:'https://zh.wikisource.org/zh-hant/三命通會_(四庫全書本)/卷02',scope:'three-member structure; virtual-candidate classification is editorial'},
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['two-members-not-complete-group','missing-middle-not-proven-virtual-actor','half-group-missing-member-not-virtual-branch','seasonal-middle-screen-editorial','unknown-hour-not-absence','no-transformation-or-strength-addition','no-event-prediction']};
 if(base.status==='restricted')return {...output,groups:[]};
 const p=validateNatalPillars(chart),known=positions.filter(k=>p[k]),voids=lookupXunVoid(p.day).voidBranches;
 const groups=Object.entries(branchGroupDefinitions()).flatMap(([family,defs])=>defs.flatMap(g=>{
  const members=g.branches.map(branch=>({branch,positions:known.filter(k=>p[k].branch===branch)}));
  const observed=members.filter(m=>m.positions.length),missing=members.filter(m=>!m.positions.length);
  if(observed.length<2)return [];
  const branch=missing[0]?.branch??null;
  const middleMissing=branch!==null&&branch===g.branches[1];
  const kind=!branch?'complete-group':family==='three'?(middleMissing?'three-arch':branch===g.branches[0]?'cardinal-storage-half':'birth-cardinal-half'):(middleMissing?'seasonal-arch':'seasonal-partial');
  const virtualCandidate=middleMissing;
  const witnesses=observed.reduce((sets,m)=>sets.flatMap(s=>m.positions.map(position=>[...s,position])),[[]]);
  const midpointIds=virtualCandidate?base.candidates.filter(c=>c.branch===branch&&witnesses.some(w=>w.length===c.positions.length&&w.every(k=>c.positions.includes(k)))).map(c=>c.id):[];
  return [{id:family+':'+g.element,family,element:g.element,members,witnesses,kind,missingBranch:branch,presence:branch?(base.completeHour?'absent':'unknown-hour'):'complete',
   virtualCandidate,midpointIds,dayVoid:branch?voids.includes(branch):null,
   symbolicHiddenStems:virtualCandidate?getHiddenStems(branch).map(h=>({stem:h.stem,role:h.role,tenGod:tenGodForStem(p.day.stem,h.stem)})):[],
   missingBranchContacts:branch?known.flatMap(position=>branchRelationsV2(branch,p[position].branch).map(r=>({position,type:r.type}))):[],
   anchorClashes:witnesses.flatMap((w,witnessIndex)=>w.flatMap(anchor=>known.filter(other=>other!==anchor&&branchRelationsV2(p[anchor].branch,p[other].branch).some(r=>r.type==='branch.clash')).map(other=>({witnessIndex,anchor,other})))),
   actualTransformation:null,actualVirtualActor:null}];
 }));
 return structuredClone({...output,groups});
}
