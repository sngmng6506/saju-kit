import {getSaju} from '../../core/calendar.js';
import {validateNatalPillars,tenGodForStem} from '../../core/natal.js';
import {getHiddenStems,HIDDEN_STEMS_VERSION} from '../../core/hidden-stems.js';
import {stemCombination} from '../../core/relations.js';
import {branchRelationsV2} from '../../core/extended-relations.js';
import {analyzeVirtualGroups,projectVirtualGroups,VIRTUAL_GROUPS_VERSION} from './virtual-groups-v1.js';
import {VIRTUAL_BRANCHES_CONVENTION} from './virtual-branches-v1.js';
import {SajuError} from '../../core/error.js';

export const VIRTUAL_CONCEALED_VERSION='virtual-concealed-v1-preview';
const positions=['year','month','day','hour'];
const schoolPairs=[['인','축'],['오','해'],['묘','신']];
const sources=[
 {id:'duan',work:'段建業盲派初級命理學',url:'https://www.scribd.com/document/948780057/',locator:'地支暗合',editionVerified:false},
 {id:'sanming',work:'三命通會',url:'https://www.shidianguji.com/zh/book/SK1610/chapter/1kf5v7g660jd5',locator:'子遙巳祿',editionVerified:false}
];
function options(input){
 if(!input||input.policy!==VIRTUAL_CONCEALED_VERSION)throw new SajuError('virtual-concealed-input','암합·암요 정책을 확인해 주세요.');
 return {...input,policy:VIRTUAL_GROUPS_VERSION};
}
export function analyzeVirtualConcealed(input){return build(analyzeVirtualGroups(options(input)),getSaju(input.birth));}
export function projectVirtualConcealed(result,input){return build(projectVirtualGroups(result,options(input)),{pillars:result.modules.unified.chart.pillars});}
function build(base,chart){
 const output={version:VIRTUAL_CONCEALED_VERSION,convention:VIRTUAL_BRANCHES_CONVENTION,status:base.status,completeHour:base.completeHour,base,sources,hiddenStemsBasis:HIDDEN_STEMS_VERSION,
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['hidden-stem-match-not-school-confirmed-dark-combination','same-pillar-hidden-pair-not-cross-branch','school-pairs-source-scoped','no-force-or-transformation','remote-invitation-not-actual-actor','source-conditions-not-exhaustive','no-event-prediction']};
 if(base.status==='restricted')return {...output,actors:[],combinations:[],schoolContacts:[],invitations:[]};
 const p=validateNatalPillars(chart),known=positions.filter(k=>p[k]);
 const actors=known.flatMap(position=>[{id:'visible:'+position,position,layer:'visible',stem:p[position].stem,role:null},...getHiddenStems(p[position].branch).map(h=>({id:'hidden:'+position+':'+h.stem,position,layer:'hidden',stem:h.stem,role:h.role}))]).map(a=>({...a,tenGod:tenGodForStem(p.day.stem,a.stem)}));
 const combinations=[];
 for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++){
  const a=actors[i],b=actors[j];if(a.layer==='visible'&&b.layer==='visible')continue;
  const relation=stemCombination(a.stem,b.stem);if(!relation)continue;
  combinations.push({id:JSON.stringify([a.id,b.id]),actorIds:[a.id,b.id],positions:[a.position,b.position],kind:a.layer!==b.layer?'visible-hidden':a.position===b.position?'within-branch-hidden':'cross-branch-hidden',associatedElement:relation.associatedElement,actualCombination:null});
 }
 const schoolContacts=[];
 for(let i=0;i<known.length;i++)for(let j=i+1;j<known.length;j++){
  const a=known[i],b=known[j],pair=schoolPairs.find(x=>p[a].branch!==p[b].branch&&x.includes(p[a].branch)&&x.includes(p[b].branch));if(!pair)continue;
  const ids=combinations.filter(c=>c.kind==='cross-branch-hidden'&&c.positions.includes(a)&&c.positions.includes(b)).map(c=>c.id);
  schoolContacts.push({id:'dark:'+a+':'+b,positions:[a,b],branches:[p[a].branch,p[b].branch],sourceId:'duan',combinationIds:ids,otherRelations:branchRelationsV2(p[a].branch,p[b].branch).map(r=>r.type),actualCombination:null});
 }
 const invitations=[];
 if(p.day.text==='갑자'&&(!p.hour||p.hour.text==='갑자')){
  const contacts=known.filter(k=>k!=='day'&&k!=='hour').flatMap(position=>{
   const q=p[position],flags=[];
   if(q.branch==='오')flags.push('zi-clash');if(q.branch==='축')flags.push('zi-bind');if(['경','신'].includes(q.stem))flags.push('visible-officer-or-killing');if(['신','유'].includes(q.branch))flags.push('source-variant-review');
   return flags.map(kind=>({position,kind}));
  });
  invitations.push({id:'zi-yao-si-lu',sourceId:'sanming',status:p.hour?'ordered-pair-observed':'hour-unknown',requiredHour:'갑자',anchorPositions:p.hour?['day','hour']:['day'],virtualBranches:['사','유'],symbolicChain:[{from:'계',to:'무',branch:'사'},{from:'병',to:'신',branch:'유'}],filledBranches:['사','유'].map(branch=>({branch,positions:known.filter(k=>p[k].branch===branch)})),contacts,actualFormation:null});
 }
 return structuredClone({...output,actors,combinations,schoolContacts,invitations});
}
