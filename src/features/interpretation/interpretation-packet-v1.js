// Lossless deduplication of repeated domain evidence, not a new judgment.
export const INTERPRETATION_PACKET_VERSION='interpretation-packet-v1-preview';
function table(){
 const rows=[],ids=new Map();
 return {rows,intern(value){const key=JSON.stringify(value);if(!ids.has(key)){ids.set(key,rows.length);rows.push(structuredClone(value));}return ids.get(key);}};
}
export function compactInterpretation(result){
 const natal=result.natal??result,t=result.temporal??null;
 const actors=table(),mechanisms=table(),objectives=table(),changes=table(),newRoutes=table();
 const domains=Object.fromEntries(Object.entries(natal.domains).map(([id,d])=>[id,{
  scope:d.scope,status:d.status,themes:structuredClone(d.themes),
  actors:d.actors.map(({theme,...actor})=>({ref:actors.intern(actor),theme})),
  mechanismRefs:(d.mechanisms??[]).map(m=>mechanisms.intern(m)),
  objectiveRefs:(d.functionalObjectives??[]).map(o=>objectives.intern(o)),actualOutcome:null
 }]));
 // References are request-local indices, not stable identifiers across calls.
 const temporal=t?{
  status:t.status,calendar:structuredClone(t.calendar),daeun:structuredClone(t.daeun),
  arrivals:structuredClone(t.arrivals),interactions:structuredClone(t.interactions),
  layers:t.mechanismChanges.map(l=>({layer:l.layer,changeRefs:l.changes.map(c=>changes.intern(c)),actualFormationChange:l.actualFormationChange})),
  newRouteRefs:t.newRoutes.map(r=>newRoutes.intern(r)),
  specialFormation:structuredClone(t.specialFormation),
  domains:structuredClone(t.domains),pairs:structuredClone(t.pairs),groups:structuredClone(t.groups),actualImpact:null
 }:null;
 return {version:INTERPRETATION_PACKET_VERSION,sourceVersion:result.version,status:result.status,natalStatus:natal.status,
  judgment:structuredClone(natal.packet),ordinaryAlternative:structuredClone(natal.ordinaryAlternative),
  domains,temporal,evidence:{actors:actors.rows,mechanisms:mechanisms.rows,objectives:objectives.rows,changes:changes.rows,newRoutes:newRoutes.rows},
  empiricallyValidated:false,independentlyValidated:false,
  limitations:[...new Set([...natal.limitations,...result.limitations])]};
}
