// Trace repository attribution without promoting editorial links to textual proof.
import {getPatternKnowledgeNavigation} from './pattern-navigation-v1.js';
import {listFunctionalObjectiveNavigation} from './objective-navigation-v1.js';
import {listPatternFamilies} from '../interpretation/pattern-knowledge-v1.js';
import {describeMechanismRule} from '../interpretation/mechanism-knowledge-v1.js';
import {describeTenGod} from '../interpretation/ten-god-knowledge-v1.js';
export const KNOWLEDGE_PROVENANCE_VERSION='knowledge-provenance-v1-preview';
const origin=(path,field,source=null)=>({path,field,source,attribution:source?'repository-source-reference':'repository-description',independentlyReverified:false});
export function getKnowledgeProvenance(query){
 if(!query||typeof query!=='object')return null;
 const {kind,id,family}=query;
 if(typeof kind!=='string'||typeof id!=='string'||(kind==='motif'&&typeof family!=='string'))return null;
 let direct=[],related=[];
 if(kind==='ten-god'&&describeTenGod(id)){
  direct=[origin('src/features/interpretation/ten-god-knowledge-v1.js','profiles')];
 }else if(kind==='pattern'){
  const p=getPatternKnowledgeNavigation(id);
  if(!p)return null;
  direct=[origin('src/features/interpretation/pattern-knowledge-v1.js','profiles',p.knowledge.source)];
 }else if(kind==='motif'){
  const p=getPatternKnowledgeNavigation(family);
  const m=p?.motifs.find(x=>x.id===id);
  if(!m)return null;
  direct=[origin('src/features/pattern/candidate-source.js','patternMotifs',m.source)];
 }else if(kind==='mechanism'&&describeMechanismRule(id)){
  direct=[origin('src/features/interpretation/mechanism-knowledge-v1.js','profiles')];
  for(const f of listPatternFamilies()){
   const p=getPatternKnowledgeNavigation(f.family);
   for(const link of p.motifMechanismLinks.filter(x=>x.mechanisms.some(m=>m.ruleId===id))){
    const m=p.motifs.find(x=>x.id===link.motifId);
    related.push({family:f.family,motifId:m.id,source:m.source,relationship:'editorially-related',entailmentConfirmed:false});
   }
  }
 }else if(kind==='objective'){
  const o=listFunctionalObjectiveNavigation().find(x=>x.description.objectiveId===id);
  if(!o)return null;
  direct=[origin('src/features/interpretation/mechanism-knowledge-v1.js','objectiveProfiles')];
  for(const link of o.relatedMotifs){
   const m=getPatternKnowledgeNavigation(link.family)?.motifs.find(x=>x.id===link.motifId);
   if(m)related.push({...link,source:m.source,relationship:'editorially-related',entailmentConfirmed:false});
  }
 }else return null;
 return {version:KNOWLEDGE_PROVENANCE_VERSION,query:kind==='motif'?{kind,id,family}:{kind,id},direct,related,
  independentlyReverified:false,empiricallyValidated:false,rightsCleared:false,
  limitations:['repository-attribution-not-primary-text-verification','related-source-not-direct-proof','not-license-clearance','no-new-selection']};
}
