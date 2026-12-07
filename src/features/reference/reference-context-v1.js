import {analyzeReferenceMatrix,REFERENCE_MATRIX_VERSION} from './reference-matrix-v1.js';
import {analyzeNatalContext} from '../../core/natal-context.js';
import {analyzeNatalRelations} from '../../core/natal-relations.js';
import {elementRelation} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
export const REFERENCE_CONTEXT_VERSION='reference-context-v1-preview';
function category(r){
 if(r.self)return 'self';
 const {type,direction}=r.elementRelation;
 if(type==='same')return 'peer';
 if(type==='generate')return direction==='left-to-right'?'generationGiven':'generationReceived';
 return direction==='left-to-right'?'controlGiven':'controlReceived';
}
export function analyzeReferenceContext({saju,policy}={}){
 if(policy!==REFERENCE_CONTEXT_VERSION)throw new SajuError('reference-context-policy','다중 기준 환경 분석 정책을 명시해 주세요.');
 const matrix=analyzeReferenceMatrix({saju,policy:REFERENCE_MATRIX_VERSION});
 const natal=analyzeNatalContext({saju}), contacts=analyzeNatalRelations({saju});
 const byId=new Map(matrix.actors.map(a=>[a.id,a]));
 const references=matrix.references.map(r=>{
  if(!r.available)return {...r,context:null};
  const a=byId.get(r.anchorId),roots=natal.rootEvidence.find(x=>x.position===r.position).matches.map(h=>({...h,actorId:'hidden:'+h.position+':'+h.stem}));
  const groups=Object.fromEntries(['peer','generationGiven','generationReceived','controlGiven','controlReceived'].map(k=>[k,[]]));
  for(const rel of r.relations)if(!rel.self)groups[category(rel)].push(rel.targetId);
  const presence=xs=>xs.length?true:matrix.completeHour?false:null;
  const principalId='hidden:month:'+natal.month.principalStem;
  return {...r,context:{
   roots,rootPresence:{exact:presence(roots.filter(h=>h.match==='exact-stem')),sameElement:presence(roots),ownPillar:presence(roots.filter(h=>h.position===r.position)),month:presence(roots.filter(h=>h.position==='month'))},
   month:{branch:natal.month.branch,season:natal.month.season,principalId,principalToAnchor:elementRelation(natal.month.principalElement,a.element),branchToAnchor:elementRelation(natal.month.branchElement,a.element),principalRelativeTenGod:r.relations.find(x=>x.targetId===principalId).tenGod},
   groups,contacts:contacts.pairs.filter(p=>p.left===r.position||p.right===r.position),
   branchGroups:contacts.groups.filter(g=>g.occurrences.some(o=>o.position===r.position)),effectiveStrength:null
  }};
 });
 return {...matrix,version:REFERENCE_CONTEXT_VERSION,references,limitations:[...matrix.limitations,'root-match-not-effective-root','month-relation-not-seasonal-strength','contacts-not-confirmed-effects','missing-hour-not-negative-evidence']};
}
