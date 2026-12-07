import {getSaju} from '../../core/calendar.js';
import {analyzeNatalRelations,analyzeCrossChartRelations} from '../../core/natal-relations.js';
import {analyzeBranchGroupsV2} from '../../core/extended-relations.js';
import {SajuError} from '../../core/error.js';
import {projectChartPairMatrix} from './chart-pair-matrix-v1.js';
export const CHART_PAIR_CONTACTS_VERSION='chart-pair-contacts-v1-preview';
const sides=['left','right'],positions=['year','month','day','hour'];
const key=g=>JSON.stringify([g.type,g.members]);
export function analyzeChartPairContacts(input){
 if(!input||input.policy!==CHART_PAIR_CONTACTS_VERSION||sides.some(s=>!input[s]?.birth||!['verified-chart','provisional-chart'].includes(input[s].birthBasis)))throw new SajuError('chart-pair-input','두 명식의 출생 정보와 분석 정책을 확인해 주세요.');
 return projectChartPairContacts(Object.fromEntries(sides.map(s=>[s,getSaju(input[s].birth)])),input);
}
export function projectChartPairContacts(charts,input){
 const m=projectChartPairMatrix(charts,input);
 const base={...m,version:CHART_PAIR_CONTACTS_VERSION,limitations:[...m.limitations,'cross-chart-repetition-not-self-punishment','cross-chart-group-membership-not-natal-formation','no-transformation-or-effect-inference']};
 if(m.status==='restricted')return {...base,contacts:null};
 const natal=Object.fromEntries(sides.map(s=>[s,analyzeNatalRelations({saju:charts[s]})]));
 const native=analyzeCrossChartRelations(charts);
 const occurrences=sides.flatMap(side=>positions.flatMap(position=>{
  const p=charts[side].pillars[position];
  return p?[{id:side+':'+position,side,position,stem:p.stem,branch:p.branch}]:[];
 }));
 const pairs=native.pairs.map(p=>({...p,id:JSON.stringify(['left:'+p.left,'right:'+p.right]),leftPillarId:'left:'+p.left,rightPillarId:'right:'+p.right,actorPairIds:m.pairs.filter(q=>{
  const l=m.actors.find(a=>a.id===q.leftActorId),r=m.actors.find(a=>a.id===q.rightActorId);
  return l.position===p.left&&r.position===p.right;
 }).map(q=>q.id),effective:null}));
 const ownKeys=Object.fromEntries(sides.map(s=>[s,new Set(natal[s].groups.map(key))]));
 // This is a combinatorial comparison only, not a synthetic natal chart.
 const crossGroups=analyzeBranchGroupsV2(occurrences.map(o=>o.branch)).flatMap(g=>{
  let witnesses=[[]];
  for(const member of g.members)witnesses=witnesses.flatMap(w=>occurrences.filter(o=>o.branch===member).map(o=>[...w,o.id]));
  const mixed=witnesses.filter(w=>sides.every(s=>w.some(id=>id.startsWith(s+':'))));
  if(!mixed.length)return [];
  const ownMembership=Object.fromEntries(sides.map(s=>[s,ownKeys[s].has(key(g))]));
  return [{...g,id:key(g),witnesses:mixed,ownMembership,requiresBothCharts:!ownMembership.left&&!ownMembership.right,effective:null,transformationConfirmed:null}];
 });
 const references=m.references.map(a=>({...a,contactIds:a.available?pairs.filter(p=>p[a.side]===a.position).map(p=>p.id):[]}));
 return {...base,references,contacts:{occurrences,natal,pairs,crossGroups,relationPolicy:native.relationPolicy}};
}
