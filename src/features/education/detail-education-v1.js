import {listDetailConcepts} from './detail-catalog-v1.js';
import {analyzeNatalStructure} from '../../core/natal.js';
import {analyzeNatalRelations} from '../../core/natal-relations.js';
import {SajuError} from '../../core/error.js';
export const DETAIL_EDUCATION_VERSION='detail-education-v1-preview';
export function projectDetailEducation(saju,k,ids){
 const catalog=listDetailConcepts(),byId=new Map(catalog.map(c=>[c.id,c]));
 const selected=ids===undefined?catalog.map(c=>c.id):ids;
 if(!Array.isArray(selected)||new Set(selected).size!==selected.length||[...selected].some(id=>!byId.has(id)))throw new SajuError('detail-concept-id','세부 개념 목록을 확인해 주세요.');
 const examples=new Map();
 const add=(id,kind,data)=>{if(!examples.has(id))examples.set(id,[]);examples.get(id).push({kind,data:structuredClone(data)});};
 const s=analyzeNatalStructure({saju}),r=analyzeNatalRelations({saju});
 for(const [position,p] of Object.entries(saju.pillars)){
  if(!p)continue;
  add('position:'+position,'observation',{position,pillar:p});
  add('stem:'+p.stem,'observation',{position,layer:'visible',stem:p.stem});
  add('branch:'+p.branch,'observation',{position,branch:p.branch});
  if(position!=='day')add('ten-god:'+s.pillars[position].stem.tenGod,'observation',{position,layer:'visible',stem:p.stem});
  for(const h of s.pillars[position].branch.hiddenStems){
   add('stem:'+h.stem,'observation',{position,layer:'hidden',...h});
   add('ten-god:'+h.tenGod,'observation',{position,layer:'hidden',...h});
  }
 }
 for(const pair of r.pairs)for(const signal of [...pair.stemSignals,...pair.branchSignals])add('relation:'+signal.type,'observation',{left:pair.left,right:pair.right,signal});
 for(const group of r.groups)add('relation:'+group.type,'observation',group);
 const restricted=k.profile.status==='restricted';
 if(!restricted){
  const p=k.patternKnowledge;
  if(p.selection.family)add('pattern:'+p.selection.family,'conditional-judgment',{selection:p.selection,ordinaryEvidence:p.ordinaryEvidence,specialEvidence:p.specialEvidence});
  for(const label of p.subtype.candidates)add('subtype:'+label,'conditional-judgment',{subtype:p.subtype,selection:p.selection});
  for(const w of k.mechanismKnowledge.witnesses)add('mechanism:'+w.ruleId,'conditional-judgment',w);
 }
 return {version:DETAIL_EDUCATION_VERSION,concepts:selected.map(id=>({...byId.get(id),examples:examples.get(id)??[],exampleStatus:examples.has(id)?'available':restricted?'restricted':'not-projected'})),selectedConceptIds:[...selected],empiricallyValidated:false,limitations:['not-projected-not-absence','no-actual-kinship-or-personality-inference','observed-relation-not-effective-action']};
}
