import {SajuError} from '../../core/error.js';
import {EXPLANATION_CONTRACT_VERSION,validateExplanationResponse} from './explanation-contract-v1.js';

export const EXPLANATION_COVERAGE_VERSION='explanation-coverage-v1-preview';
const bad=()=>new SajuError('explanation-coverage-input','해설 근거 검사 입력을 확인해 주세요.');

// Only trusted, same-turn V23 contracts. This is a presentation checklist,
// not an interpretation policy or semantic entailment checker.
export function buildExplanationCoverage(contract){
 if(contract?.version!==EXPLANATION_CONTRACT_VERSION||!Array.isArray(contract.references)||!Array.isArray(contract.packet?.topics))throw bad();
 const refs=contract.references,topics=contract.packet.topics,groups=[];
 const add=(id,level,match)=>{
  const evidenceIds=refs.filter(match).map(r=>r.id);
  if(evidenceIds.length)groups.push({id,level,evidenceIds});
 };
 const path=(...parts)=>r=>parts.every((p,i)=>r.path[i]===p);
 add('scope','required',path('status'));
 add('limitations','required',path('limitations'));
 if(contract.packet.profile==='tiered-stem-reading'){
  if(contract.status!=='restricted'){
   add('stem-reading-primary','required',path('readingEvidence','primaryEvidence'));
   add('stem-reading-structure','conditional',path('readingEvidence','structuralEvidence'));
   add('stem-reading-conditional','optional',path('readingEvidence','conditionalEvidence'));
   add('stem-reading-latent','optional',path('readingEvidence','latentEvidence'));
   for(const [i,f] of contract.packet.readingEvidence.frames.entries()){
    if(f.primaryEvidence)add('stem-reading-frame:'+i,'required',path('readingEvidence','frames',i,'primaryEvidence'));
    if(f.missingLayers.length)add('stem-reading-missing-layers:'+i,'required',path('readingEvidence','frames',i,'missingLayers'));
   }
  }
  return {version:EXPLANATION_COVERAGE_VERSION,groups,selectionAuthority:false,semanticValidation:false};
 }
 if(contract.status==='restricted'){
  add('available-pillars','required',path('pillars'));
 }else{
  const general=topics.some(t=>['overview','pattern','useful','methods','temporal'].includes(t));
  add('native-judgment',general?'required':'conditional',path('core','judgment'));
  add('special-review',general?'required':'conditional',path('core','special'));
  add('functional-objectives',general?'required':'conditional',path('core','objectives'));
  add('competing-functions',general?'required':'conditional',r=>path('core','conflictReview')(r)&&(()=>{
   const v=contract.packet.core.conflictReview[r.path[2]];
   return !!(v?.roleTensions?.length||v?.competitions?.length);
  })());
  add('structural-routes','conditional',path('core','routes'));
  add('conditions','conditional',path('core','conditions'));
  add('alternatives','conditional',path('core','alternatives'));
  add('recovery','conditional',path('core','recoveryLinks'));
  add('method-review',topics.some(t=>['useful','methods'].includes(t))?'required':'optional',path('methods'));
  for(const t of topics){
   if(['wealth','career','social','relationships','disposition','learning'].includes(t))add('domain:'+t,'required',path('domains','selected',t));
   if(['shinsal','lifeStages','kinship'].includes(t))add('auxiliary:'+t,'required',path('auxiliary',t));
  }
  if(topics.includes('temporal'))add('temporal','required',path('temporal','layers'));
 }
 return {version:EXPLANATION_COVERAGE_VERSION,groups,selectionAuthority:false,semanticValidation:false};
}

export function reviewExplanationCoverage(contract,response){
 const coverage=buildExplanationCoverage(contract);
 const structural=validateExplanationResponse(contract,response);
 // Invalid answers receive no coverage credit. A reference in an unrelated
 // claim kind is not credited; even matching kind does not prove meaning.
 const kinds=new Map(contract.references.map(r=>[r.id,r.kind]));
 const cited=new Set(structural.valid?response.claims.flatMap(c=>c.evidenceIds.filter(id=>kinds.get(id)===c.kind)):[]);
 const groups=coverage.groups.map(g=>({...g,citedIds:g.evidenceIds.filter(id=>cited.has(id)),missingIds:g.evidenceIds.filter(id=>!cited.has(id))}));
 const missingRequired=groups.filter(g=>g.level==='required'&&!g.citedIds.length).map(g=>g.id);
 return {version:EXPLANATION_COVERAGE_VERSION,structural,groups,missingRequired,requiredGroupsReferenced:structural.valid&&!missingRequired.length,selectionAuthority:false,semanticValidation:false,requiresSemanticReview:true};
}
