import {reviewTransformationSpecialPattern} from './special-pattern.mjs';

// A research comparison, not an ordinary-pattern classifier or a selector.
// Ordinary evidence is explicitly external to this research policy.
const states=new Set(['supported','opposed','contested','unresolved']);
export function compareInterpretationHypotheses({special,ordinary}={}){
 if(!special||special.version!=='transformation-special-pattern-v1'||special.decisionAuthority!==false||!Array.isArray(special.reviews))throw new TypeError('invalid special review');
 if(!ordinary||typeof ordinary.policy!=='string'||!ordinary.policy.trim()||!states.has(ordinary.status)||!Array.isArray(ordinary.evidenceRefs)||ordinary.evidenceRefs.some(x=>typeof x!=='string'||!x.trim()))throw new TypeError('invalid ordinary hypothesis');
 if(ordinary.status!=='unresolved'&&!ordinary.evidenceRefs.length)throw new TypeError('ordinary evidence required');
 const ids=new Set();
 const alternatives=special.reviews.map(r=>{
  if(!r||typeof r.candidateId!=='string'||ids.has(r.candidateId)||!states.has(r.patternFormation)||!states.has(r.patternMaintenance)||r.decisionAuthority!==false)throw new TypeError('invalid special alternative');
  ids.add(r.candidateId);
  const a=ordinary.status,b=r.patternFormation;
  const relation=a==='supported'&&b==='supported'?'competing-positive-hypotheses':
   a==='contested'||b==='contested'?'contested-evidence':
   a==='supported'&&b==='opposed'?'ordinary-supported-special-opposed':
   a==='opposed'&&b==='supported'?'special-supported-ordinary-opposed':
   a==='opposed'&&b==='opposed'?'both-opposed':'unresolved-comparison';
  return {candidateId:r.candidateId,target:r.target,ordinaryStatus:a,specialFormation:b,specialMaintenance:r.patternMaintenance,relation,selection:null};
 });
 return {version:'interpretation-boundary-v1',ordinary:{policy:ordinary.policy,status:ordinary.status,evidenceRefs:[...new Set(ordinary.evidenceRefs)],scope:'external-conditional-hypothesis'},alternatives,
  dayCandidateObservation:special.dayCandidateObservation,selection:null,ordinaryPatternOverride:false,decisionAuthority:false};
}
export function reviewInterpretationBoundary({saju,ordinary}={}){
 const special=reviewTransformationSpecialPattern({saju});
 return {...compareInterpretationHypotheses({special,ordinary}),special};
}
