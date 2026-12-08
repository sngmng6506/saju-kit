import {getSaju} from '../../core/calendar.js';
import {validateNatalPillars,tenGodForStem} from '../../core/natal.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {branchRelationsV2} from '../../core/extended-relations.js';
import {lookupXunVoid} from '../auxiliary/multi-gongmang-v1.js';
import {analyzeVirtualConcealed,projectVirtualConcealed,VIRTUAL_CONCEALED_VERSION} from './virtual-concealed-v1.js';
import {VIRTUAL_BRANCHES_CONVENTION} from './virtual-branches-v1.js';
import {SajuError} from '../../core/error.js';

export const VIRTUAL_CLASH_VERSION='virtual-clash-v1-preview';
const positions=['year','month','day','hour'];
const sources=[
 {id:'flying',work:'三命通會',section:'飛天祿馬',url:'https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/148/',parallelUrl:'https://www.shidianguji.com/zh/book/SK1610/chapter/1kf5v79fbgdnp'},
 {id:'reverse',work:'三命通會',section:'倒沖祿',url:'https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/149/',parallelUrl:'https://www.shidianguji.com/zh/book/SK1610/chapter/1kf5v79fbgqat'}
];
const rules=[
 ['geng-zi','경자','오','정',['해','자'],['축'],['미','인','술']],
 ['ren-zi','임자','오','기',['해','자'],['축'],['미','인','술']],
 ['xin-hai','신해','사','병',['해','자'],['인'],['신','유','축']],
 ['gui-hai','계해','사','무',['해','자'],['인'],['신','유','축']],
 ['bing-wu','병오','자','계',['사','오','미'],['미'],[]],
 ['ding-si','정사','해','임',['사','오','미'],['신','진'],[]]
].map(([id,day,targetBranch,officerStem,seasonBranches,bindingBranches,retentionBranches],i)=>({id,day,anchorBranch:day[1],targetBranch,officerStem,seasonBranches,bindingBranches,retentionBranches,kind:i<4?'flying-lu-ma':'reverse-clash-lu',sourceId:i<4?'flying':'reverse'}));
export function listVirtualClashRules(){return structuredClone(rules);}
function options(input){
 if(!input||input.policy!==VIRTUAL_CLASH_VERSION)throw new SajuError('virtual-clash-input','도충 정책을 확인해 주세요.');
 return {...input,policy:VIRTUAL_CONCEALED_VERSION};
}
export function analyzeVirtualClash(input){return build(analyzeVirtualConcealed(options(input)),getSaju(input.birth));}
export function projectVirtualClash(result,input){return build(projectVirtualConcealed(result,options(input)),{pillars:result.modules.unified.chart.pillars});}
function build(base,chart){
 const output={version:VIRTUAL_CLASH_VERSION,convention:VIRTUAL_BRANCHES_CONVENTION,status:base.status,completeHour:base.completeHour,base,sources,
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['six-source-day-screens-not-all-inverted-clash-doctrines','repeat-threshold-two-is-minimal-editorial-screen-not-sufficient-force','season-branch-screen-not-qi','flying-hai-variants-may-relax-season','reverse-ding-si-xin-hai-exception-not-adjudicated','retention-contact-not-effective-binding','filled-target-not-automatic-rejection','unknown-hour-not-absence','virtual-officer-not-natal-actor','no-formation-or-event-confirmation']};
 if(base.status==='restricted')return {...output,candidates:[]};
 const p=validateNatalPillars(chart),known=positions.filter(k=>p[k]),rule=rules.find(r=>r.day===p.day.text);
 if(!rule)return {...output,candidates:[]};
 const at=branches=>known.filter(k=>branches.includes(p[k].branch));
 const repeatPositions=at([rule.anchorBranch]),filledPositions=at([rule.targetBranch]),bindingPositions=at(rule.bindingBranches),retentionPositions=at(rule.retentionBranches);
 const visibleRoles=known.map(position=>({position,stem:p[position].stem,tenGod:tenGodForStem(p.day.stem,p[position].stem)}));
 const officerPositions=visibleRoles.filter(a=>['정관','편관'].includes(a.tenGod)),wealthPositions=visibleRoles.filter(a=>['정재','편재'].includes(a.tenGod));
 const actualClashes=repeatPositions.flatMap(anchor=>filledPositions.map(target=>({anchor,target})));
 const retentionContacts=retentionPositions.map(position=>({position,types:branchRelationsV2(rule.targetBranch,p[position].branch).map(r=>r.type)}));
 const c={id:rule.id,rule,repeatPositions,repetitionScreen:repeatPositions.length>=2?'observed':base.completeHour?'not-observed':'unknown-hour',
  seasonScreen:rule.seasonBranches.includes(p.month.branch),filledPositions,presence:filledPositions.length?'filled':base.completeHour?'absent':'unknown-hour',bindingPositions,retentionPositions,retentionContacts,officerPositions,wealthPositions,actualClashes,
  dayVoid:lookupXunVoid(p.day).voidBranches.includes(rule.targetBranch),
  symbolicOfficer:{branch:rule.targetBranch,stem:rule.officerStem,tenGod:tenGodForStem(p.day.stem,rule.officerStem),hiddenRole:getHiddenStems(rule.targetBranch).find(h=>h.stem===rule.officerStem)?.role??null},
  exceptionReview:rule.id==='ding-si'&&p.hour?.text==='신해',actualFormation:null,actualVirtualActor:null};
 return structuredClone({...output,candidates:[c]});
}
