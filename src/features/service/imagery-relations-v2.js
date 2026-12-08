import {analyzeImageryRelations,projectImageryRelations,IMAGERY_RELATIONS_VERSION,MANGPAI_IMAGERY_CONVENTION} from './imagery-relations-v1.js';
import {getMangpaiGroundingPolicy} from './mangpai-grounding-v1.js';
import {elementRelation,stemInfo} from '../../core/elements.js';
import {stemCombination,branchPairRelations} from '../../core/relations.js';
import {SajuError} from '../../core/error.js';

export const IMAGERY_RELATIONS_V2_VERSION='imagery-relations-v2-preview';
function options(input){
 if(!input||input.policy!==IMAGERY_RELATIONS_V2_VERSION)throw new SajuError('imagery-relations-input','물상 관계 V2 정책을 확인해 주세요.');
 return {...input,policy:IMAGERY_RELATIONS_VERSION};
}
export function analyzeImageryRelationsV2(input){return build(analyzeImageryRelations(options(input)));}
export function projectImageryRelationsV2(result,input){return build(projectImageryRelations(result,options(input)));}
function build(base){
 const {lu,halfLu}=getMangpaiGroundingPolicy();
 const slots=base.imagery.slots.filter(s=>s.available).map(s=>({...s,entry:base.imagery.entries.find(e=>e.id===s.pillarId)}));
 const day=slots.find(s=>s.position==='day');
 const dayConnections=base.carrying.map(c=>{
  const s=slots.find(x=>x.position===c.position);
  if(!day)return {position:c.position,status:'day-out-of-scope',evidence:[],actualConnection:null};
  if(s.position==='day')return {position:c.position,status:'day-self',evidence:[],actualConnection:null};
  const a=s.entry.pillar,d=day.entry.pillar,evidence=[];
  const add=(kind,from,to,detail)=>evidence.push({kind,from,to,detail});
  const stem='visible:'+s.position,branch='branch:'+s.position,ds='visible:day',db='branch:day';
  if(a.stem===d.stem)add('same-stem',stem,ds,null);
  if(a.branch===d.branch)add('same-branch',branch,db,null);
  const combine=stemCombination(a.stem,d.stem);
  if(combine)add('stem-combine',stem,ds,combine);
  for(const b of branchPairRelations(a.branch,d.branch))add(b.type,branch,db,b);
  for(const [st,br,si,bi] of [[a.stem,d.branch,stem,db],[d.stem,a.branch,ds,branch]]){
   if(lu[st]===br)add('full-lu',si,bi,null);
   else if(halfLu[st]===br)add('half-lu',si,bi,null);
  }
  add('stem-element-relation',stem,ds,elementRelation(s.entry.surface.stemElement,day.entry.surface.stemElement));
  add('branch-element-relation',branch,db,elementRelation(s.entry.surface.branchElement,day.entry.surface.branchElement));
  return {position:c.position,status:'observed',evidence,actualConnection:null};
 });
 const actors=base.imagery.knowledge.actors;
 const occurrences=[...actors.map(a=>({id:a.id,position:a.position,layer:a.layer,symbol:a.stemKnowledgeId,functional:a.dayReference?null:a.tenGodKnowledgeId,element:stemInfo(a.stem).element})),...slots.map(s=>({id:'branch:'+s.position,position:s.position,layer:'branch',symbol:s.entry.branchKnowledgeId,functional:null,element:s.entry.surface.branchElement}))];
 function groups(key){
  const map=new Map();
  for(const o of occurrences){const k=o[key];if(k===null)continue;if(!map.has(k))map.set(k,[]);map.get(k).push(o);}
  return [...map].filter(([,v])=>v.length>=2).map(([key,v])=>({key,occurrenceIds:v.map(o=>o.id),positions:[...new Set(v.map(o=>o.position))],layers:[...new Set(v.map(o=>o.layer))],actualCommonImage:null}));
 }
 return {version:IMAGERY_RELATIONS_V2_VERSION,convention:MANGPAI_IMAGERY_CONVENTION,status:base.status,completeHour:base.completeHour,base,dayConnections,occurrences,commonImagery:{symbolicGroups:groups('symbol'),functionalGroups:groups('functional'),elementalGroups:groups('element'),independentEvidence:false},selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['day-reference-must-be-in-selected-scope','native-contact-not-confirmed-carrying','clash-not-automatic-negation','elemental-relation-not-sufficient','common-groups-editorial-not-validated-school-rules','overlapping-groups-not-independent','day-self-excluded-from-functional-group','hidden-and-visible-not-equivalent-expression','no-personal-prediction']};
}
