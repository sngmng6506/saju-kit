import {analyzeFormationEvidence} from '../../src/core/formation-evidence.js';
import {analyzeElementStructure} from '../../src/core/element-structure.js';
import {elementRelation} from '../../src/core/elements.js';
import {observeCompetition} from './competition.mjs';

const slots=['year','month','day','hour'];
const sameSlots=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
const towards=(a,b,type)=>{const r=elementRelation(a,b);return r.type===type&&r.direction==='left-to-right';};

/** Candidate-local literal facts, not sufficient classical conditions. */
export function observeTransformationContext({saju}={}){
 const formation=analyzeFormationEvidence({saju});
 const structure=analyzeElementStructure({saju});
 const competition=observeCompetition(slots.map(k=>saju.pillars[k]?.stem??null));
 const candidates=competition.candidates.map(c=>{
  const matches=formation.formations.filter(f=>f.type==='stem.combine'&&sameSlots(f.positions,c.participants)&&f.target===c.target);
  if(matches.length!==1)throw new Error('formation candidate parity: '+c.id);
  const f=matches[0];
  const profile=structure.profiles.find(p=>p.element===c.target);
  if(!profile)throw new Error('unknown candidate target');
  const sources=structure.profiles.filter(p=>towards(p.element,c.target,'generate'));
  const controllers=structure.profiles.filter(p=>towards(p.element,c.target,'control'));
  const describe=p=>({element:p.element,visible:p.visible.map(v=>({position:v.position,stem:v.stem,participating:c.participants.includes(v.position),rootMatches:v.matches})),roots:p.roots});
  return {candidateId:c.id,target:c.target,formationRef:f.id,
   month:{principalElement:formation.month.monthPrincipalElement,seasonElement:formation.month.seasonElement,principalRelation:f.monthRelation,seasonRelation:f.seasonRelation,commandResolved:false},
   targetRoots:f.roots,targetVisible:f.visible,participantRoots:f.participantRoots,
   generatingProfiles:sources.map(describe),controllingProfiles:controllers.map(describe),
   overlaps:{sameTarget:f.sameTargetOverlaps,competing:f.competingOverlaps,clash:f.clashOverlap,other:f.otherDisruptions},
   competitionRefs:competition.conflicts.filter(e=>e.candidateIds.includes(c.id)).map(e=>e.candidateIds),
   completeness:{hour:structure.completeHour,monthCommand:false,mechanism:false},
   formationStatus:'unresolved',decisionAuthority:false};
 });
 return {version:'transformation-context-v1',competition,candidates,decisionAuthority:false};
}
