import {layerArrivals} from '../../src/features/transit/arrivals.js';
import {tenGodForStem} from '../../src/core/natal.js';

// A match is an arrival of a natal role element, not increased effective force.
export function projectTemporalRoleArrivals(packet,temporal,dayStem){
 if(temporal.status!=='diagnostic'||!temporal.observations)return [];
 if(!['assumed','conditional','alternative-only'].includes(packet.formation.ordinaryApplicability))return [];
 const useful=packet.useful;
 const special=packet.specialInterpretation;
 const preferred=new Set(useful?.element?[useful.element]:[]);
 const candidates=new Set(useful?.candidateElements??[]);
 const favorable=new Set(packet.favorableElements??[]);
 const adverse=new Set(packet.unfavorableElements??[]);
 const mixed=new Set(packet.mixedElements??[]);
 const conditional=new Set(special?.conditionalElements??[]);
 function classify(e){
  const positive=preferred.has(e)||favorable.has(e),negative=adverse.has(e);
  if(mixed.has(e)||positive&&negative)return 'mixed';
  if(preferred.has(e))return 'preferred-element-match';
  if(favorable.has(e))return 'favorable-element-match';
  if(negative)return 'adverse-element-match';
  if(candidates.has(e))return 'useful-candidate-match';
  if(conditional.has(e))return 'conditional-role-match';
  return 'unassigned';
 }
 return temporal.observations.layers.map(l=>({
  layer:l.id,pillar:l.pillar.text,
  arrivals:layerArrivals(l).map(a=>({...a,tenGod:tenGodForStem(dayStem,a.stem),stance:classify(a.element),effective:null})),
  actualImpact:null
 }));
}
