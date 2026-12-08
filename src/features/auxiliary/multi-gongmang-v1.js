import {getSaju} from '../../core/calendar.js';
import {validateNatalPillars} from '../../core/natal.js';
import {BRANCHES,STEMS,mod} from '../../core/ganji.js';
import {branchPairRelations} from '../../core/relations.js';
import {SajuError} from '../../core/error.js';
import {voidBranches} from '../shinsal/rules.js';
import {evaluateTemporalContext,TEMPORAL_CONTEXT_VERSION} from '../transit/temporal-context.js';

export const MULTI_GONGMANG_VERSION='multi-gongmang-v1-preview';
const positions=['year','month','day','hour'];
const scopes={day:'canonical-day',year:'classical-year-context',month:'structural-extension',hour:'structural-extension'};
const layerIds=['daeun','seun','wolun','ilun'];

export function lookupXunVoid(pillar){
 const branches=voidBranches(pillar);
 const headBranch=BRANCHES[mod(BRANCHES.indexOf(pillar.branch)-STEMS.indexOf(pillar.stem),12)];
 return {xunHead:{stem:'갑',branch:headBranch,text:'갑'+headBranch},voidBranches:branches};
}

export function analyzeMultiGongmang(input){
 if(!input||input.policy!==MULTI_GONGMANG_VERSION||!input.birth||
 !['verified-chart','provisional-chart'].includes(input.birthBasis)||
 input.gender!==undefined&&!['남','여'].includes(input.gender))throw new SajuError('multi-gongmang-input','공망 정책과 출생 근거 및 운세 구분을 확인해 주세요.');
 return projectMultiGongmang(getSaju(input.birth),input);
}
export function projectMultiGongmang(chart,input){
 const p=validateNatalPillars(chart);
 const base={version:MULTI_GONGMANG_VERSION,canonicalReference:'day',completeHour:p.hour!==null,
 source:'https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/046/',
 selectionAuthority:false,empiricallyValidated:false,actualImpact:null,cancellationConfirmed:null,
 limitations:['xun-two-branches-only','month-hour-structural-extension-not-source-validated',
 'no-independent-evidence-count','no-void-cancellation','no-strength-or-role-removal',
 'no-event-prediction','sampled-temporal-context','no-exact-daeun-transition']};
 const t=input.target===undefined?null:evaluateTemporalContext({chart,
 birth:{...chart.solar,hh:input.birth.hh??null,mm:input.birth.mm??null,calendar:'solar',timezone:input.birth.timezone??'Asia/Seoul'},
 birthBasis:input.birthBasis,target:input.target,gender:input.gender,policy:TEMPORAL_CONTEXT_VERSION});
 if(input.birthBasis==='provisional-chart')return {...base,status:'restricted',references:[],pairs:[],temporal:null};
 const references=positions.map(position=>{
  const anchor=p[position],xun=anchor?lookupXunVoid(anchor):null;
  return {position,scope:scopes[position],available:!!anchor,anchor:anchor?{...anchor}:null,xun,
   targets:positions.filter(q=>q!==position).map(q=>({position:q,branch:p[q]?.branch??null,
    matched:xun&&p[q]?xun.voidBranches.includes(p[q].branch):null}))};
 });
 const pairs=references.flatMap((a,i)=>references.slice(i+1).map(b=>{
  const leftToRight=a.targets.find(x=>x.position===b.position).matched;
  const rightToLeft=b.targets.find(x=>x.position===a.position).matched;
  return {left:a.position,right:b.position,leftToRight,rightToLeft,
   mutual:leftToRight===null||rightToLeft===null?null:leftToRight&&rightToLeft,
   scope:a.position==='year'&&b.position==='day'?'classical-year-day-context':'structural-pair-observation'};
 }));
 let temporal=null;
 if(t){
  const layers=layerIds.map(id=>{
   const q=id==='daeun'?t.daeun.band:t.calendar[id].pillar;
   return {id,pillar:q?{stem:q.stem,branch:q.branch,text:q.text}:null,status:id==='daeun'?t.daeun.status:'observed',reason:id==='daeun'?t.daeun.reason:null};
  });
  const contacts=references.flatMap(r=>layers.map(l=>({
   reference:r.position,layer:l.id,matched:r.xun&&l.pillar?r.xun.voidBranches.includes(l.pillar.branch):null,
   natalVoidContacts:r.targets.filter(q=>q.matched===true).map(q=>({
    position:q.position,sameBranch:l.pillar?l.pillar.branch===q.branch:null,
    relationTypes:l.pillar?branchPairRelations(q.branch,l.pillar.branch).map(x=>x.type):null
   })),cancellationConfirmed:null,actualImpact:null
  })));
  temporal={status:t.status,layers,contacts,actualImpact:null};
 }
 return {...base,status:p.hour&&(!t||t.status==='diagnostic')?'diagnostic':'partial',references,pairs,temporal};
}
