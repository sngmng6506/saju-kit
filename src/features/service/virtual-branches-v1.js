import {getSaju,hourPillar} from '../../core/calendar.js';
import {validateNatalPillars,tenGodForStem} from '../../core/natal.js';
import {BRANCHES,mod} from '../../core/ganji.js';
import {branchElement,elementRelation} from '../../core/elements.js';
import {branchRelationsV2} from '../../core/extended-relations.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {lookupXunVoid} from '../auxiliary/multi-gongmang-v1.js';
import {COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';
import {SajuError} from '../../core/error.js';

export const VIRTUAL_BRANCHES_VERSION='virtual-branches-v1-preview';
export const VIRTUAL_BRANCHES_CONVENTION='sanming-gong-lu-gui-v1';
const source={work:'三命通會',section:'卷六 拱祿拱貴',url:'https://www.shidianguji.com/zh/book/SK1610/chapter/1kf5v7gd666fd',parallelUrl:'https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/096/',editionCollationComplete:false};
const rules=[
 ['lu-1','gong-lu','계해','계축','자'],['lu-2','gong-lu','계축','계해','자'],
 ['lu-3','gong-lu','정사','정미','오'],['lu-4','gong-lu','기미','기사','오'],['lu-5','gong-lu','무진','무오','사'],
 ['gui-1','gong-gui','갑신','갑술','유'],['gui-2','gong-gui','을미','을유','신'],
 ['gui-3','gong-gui','갑인','갑자','축'],['gui-4','gong-gui','무신','무오','미'],['gui-5','gong-gui','신축','신묘','인']
].map(([id,kind,day,hour,branch],i)=>({id,kind,day,hour,branch,meaning:kind==='gong-lu'?'lu':i<7?'officer':'officer-and-tianyi',source}));
const positions=['year','month','day','hour'];
const bad=()=>new SajuError('virtual-branches-input','허자론 정책 및 출생 근거를 확인해 주세요.');
function validate(input){
 if(!input||input.policy!==VIRTUAL_BRANCHES_VERSION||input.convention!==VIRTUAL_BRANCHES_CONVENTION||input.target!==undefined||input.targets!==undefined)throw bad();
}
export function listVirtualBranchRules(){return structuredClone(rules);}
export function analyzeVirtualBranches(input){
 validate(input);if(!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw bad();
 return project(getSaju(input.birth),input.birthBasis);
}
export function projectVirtualBranches(result,input){
 validate(input);if(result?.version!==COMPREHENSIVE_CHART_VERSION||!['verified-chart','provisional-chart'].includes(result.birthBasis))throw bad();
 return project({pillars:result.modules.unified.chart.pillars},result.birthBasis);
}
function midpoint(a,b){
 const i=BRANCHES.indexOf(a),j=BRANCHES.indexOf(b);
 return mod(j-i,12)===2?BRANCHES[mod(i+1,12)]:mod(i-j,12)===2?BRANCHES[mod(j+1,12)]:null;
}
function project(chart,birthBasis){
 const p=validateNatalPillars(chart),completeHour=p.hour!==null;
 const base={version:VIRTUAL_BRANCHES_VERSION,convention:VIRTUAL_BRANCHES_CONVENTION,completeHour,status:birthBasis==='provisional-chart'?'restricted':completeHour?'diagnostic':'partial',source,
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['virtual-branch-not-natal-occurrence','no-strength-root-or-transformation-input','adjacent-midpoint-is-editorial-screen','ordered-day-hour-rules-only','day-xun-void-screen-not-full-void-doctrine','month-relation-not-confirmed-qi','contact-not-automatic-destruction','unknown-hour-possibility-not-inference','no-formation-or-fortune-confirmation']};
 if(birthBasis==='provisional-chart')return {...base,candidates:[],pendingRules:[]};
 const known=positions.filter(k=>p[k]);
 const voids=lookupXunVoid(p.day).voidBranches;
 const candidates=[];
 for(let i=0;i<positions.length-1;i++){
  const left=positions[i],right=positions[i+1],a=p[left],b=p[right];
  if(!a||!b)continue;
  const branch=midpoint(a.branch,b.branch);if(!branch)continue;
  const rule=left==='day'&&right==='hour'?rules.find(r=>r.day===a.text&&r.hour===b.text):null;
  const filledPositions=known.filter(k=>p[k].branch===branch);
  const contacts=known.flatMap(k=>branchRelationsV2(branch,p[k].branch).map(r=>({position:k,type:r.type})));
  const anchorContacts=[left,right].flatMap(k=>known.filter(q=>q!==k).flatMap(q=>branchRelationsV2(p[k].branch,p[q].branch).filter(r=>['branch.clash','branch.break','branch.harm','branch.selfPunishment','branch.mutualPunishment','branch.punishmentCandidate'].includes(r.type)).map(r=>({anchor:k,other:q,type:r.type}))));
  candidates.push({id:'virtual:'+left+':'+right+':'+branch,positions:[left,right],branch,sameStem:a.stem===b.stem,ruleId:rule?.id??null,kind:rule?.kind??'midpoint-screen',
   presence:filledPositions.length?'filled':completeHour?'absent':'unknown-hour',filledPositions,dayVoid:voids.includes(branch),
   monthRelation:elementRelation(branchElement(p.month.branch),branchElement(branch)),
   symbolicHiddenStems:getHiddenStems(branch).map(h=>({stem:h.stem,role:h.role,tenGod:tenGodForStem(p.day.stem,h.stem)})),
   contacts,anchorContacts,actualFormation:null});
 }
 const pendingRules=completeHour?[]:rules.filter(r=>r.day===p.day.text&&Array.from({length:12},(_,i)=>hourPillar(p.day.stem,2*i).text).includes(r.hour)).map(r=>({ruleId:r.id,requiredHour:r.hour,branch:r.branch,status:'hour-unknown'}));
 return structuredClone({...base,candidates,pendingRules});
}
