import {analyzeImageryRelationsV2,projectImageryRelationsV2,IMAGERY_RELATIONS_V2_VERSION} from './imagery-relations-v2.js';
import {MANGPAI_IMAGERY_CONVENTION} from './imagery-relations-v1.js';
import {elementRelation} from '../../core/elements.js';
import {stemCombination,branchPairRelations,analyzeBranchGroups} from '../../core/relations.js';
import {SajuError} from '../../core/error.js';

export const IMAGERY_COMPOSITION_VERSION='imagery-composition-v1-preview';
function options(input){
 if(!input||input.policy!==IMAGERY_COMPOSITION_VERSION)throw new SajuError('imagery-composition-input','복합 물상 정책을 확인해 주세요.');
 return {...input,policy:IMAGERY_RELATIONS_V2_VERSION};
}
export function analyzeImageryComposition(input){return build(analyzeImageryRelationsV2(options(input)));}
export function projectImageryComposition(result,input){return build(projectImageryRelationsV2(result,options(input)));}
function build(base){
 const occurrences=base.occurrences.filter(o=>o.layer!=='hidden');
 const slots=base.base.imagery.slots.filter(s=>s.available);
 const entry=s=>base.base.imagery.entries.find(e=>e.id===s.pillarId);
 const stems=slots.map(s=>({id:s.stemActorId,value:entry(s).pillar.stem}));
 const branches=slots.map(s=>({id:'branch:'+s.position,value:entry(s).pillar.branch}));
 const byId=new Map(occurrences.map(o=>[o.id,o]));
 const candidates=[];
 function add(kind,ids,native,associatedElement=null){
  candidates.push({id:JSON.stringify([kind,...ids]),kind,occurrenceIds:ids,symbolIds:[...new Set(ids.map(id=>byId.get(id).symbol))],native,associatedElement,actualTransformation:null,actualImage:null});
 }
 for(let i=0;i<occurrences.length;i++)for(let j=i+1;j<occurrences.length;j++){
  const a=occurrences[i],b=occurrences[j],r=elementRelation(a.element,b.element);
  if(r.type==='same')continue;
  const ids=r.direction==='left-to-right'?[a.id,b.id]:[b.id,a.id];
  add('element-'+r.type,ids,{type:r.type,direction:'from-to'});
 }
 for(let i=0;i<stems.length;i++)for(let j=i+1;j<stems.length;j++){
  const a=stems[i],b=stems[j],r=stemCombination(a.value,b.value);
  if(r)add(r.type,[a.id,b.id],r,r.associatedElement);
 }
 const full=analyzeBranchGroups(branches.map(b=>b.value));
 for(let i=0;i<branches.length;i++)for(let j=i+1;j<branches.length;j++){
  const a=branches[i],b=branches[j];
  for(const r of branchPairRelations(a.value,b.value)){
   if(full.some(f=>f.type+'Candidate'===r.type&&r.members.every(m=>f.members.includes(m))))continue;
   add(r.type,[a.id,b.id],r,r.associatedElement??null);
  }
 }
 for(const g of full){
  let choices=[[]];
  for(const member of g.members)choices=choices.flatMap(ids=>branches.filter(b=>b.value===member).map(b=>[...ids,b.id]));
  for(const ids of choices)add(g.type,ids,g,g.associatedElement);
 }
 for(const l of base.base.substitution)add(l.kind,[l.stemActorId,'branch:'+l.branchPosition],{kind:l.kind,ownPillar:l.ownPillar});
 const conflicts=candidates.filter(c=>c.kind==='branch.clash');
 const compositions=candidates.map(c=>({...c,overlappingClashIds:conflicts.filter(x=>x.id!==c.id&&x.occurrenceIds.some(id=>c.occurrenceIds.includes(id))).map(x=>x.id)}));
 return {version:IMAGERY_COMPOSITION_VERSION,convention:MANGPAI_IMAGERY_CONVENTION,status:base.status,completeHour:base.completeHour,base,compositions,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['editorial-native-relation-composition-not-attested-huaxiang-rule','surface-occurrences-only','elemental-edges-not-effective-action','associated-element-not-transformation','full-group-only-with-three-distinct-members','overlapping-clash-not-automatic-cancellation','nayin-not-used-as-surface-element','selected-scope-not-negative-evidence','no-composite-image-selection-or-personal-prediction']};
}
