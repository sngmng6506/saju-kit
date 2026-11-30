// H6-L: endpoint-resolved contrast. Observation, not effective damage.
export const CONFLICT_TOPOLOGY_VERSION='formation-conflict-topology-v1';
const uniq=xs=>[...new Set(xs)].sort();
const key=(...xs)=>JSON.stringify(xs);
const screened=r=>r.features.allActorsAnchored&&r.features.allEdgesLocal&&!r.features.participantDependency;
const punishment=new Set(['branch.punishmentCandidate','branch.mutualPunishment','branch.selfPunishment']);
const link=(a,b,d)=>d.positions.length===2&&d.positions.includes(a)&&d.positions.includes(b);
export function analyzeConflictTopology({candidateId,target,completeHour,formationState,monthSupports,dayRoots,daySeatStage,pressureNodes,targetNodes,routes,disruptions}){
 const roots=targetNodes.filter(n=>n.layer==='branch'&&n.role!=='residual');
 const pressures=pressureNodes.filter(n=>n.layer==='branch'&&n.role!=='residual');
 const targetIds=new Set(targetNodes.map(n=>n.id));
 const pressureIds=new Set(pressureNodes.map(n=>n.id));
 const damage=routes.filter(r=>r.purposes.includes('target-damage'));
 for(const r of damage)if(!targetIds.has(r.recipient.id)||!pressureIds.has(r.actors[0].id))throw Error('damage endpoint mismatch');
 const direct=roots.map(n=>{
  const hits=damage.filter(r=>r.recipient.id===n.id);
  const directScreened=hits.filter(screened);
  const related=targetNodes.filter(v=>v.layer==='stem'&&v.rootPositions.includes(n.position));
  return {rootId:n.id,position:n.position,role:n.role,directDamageRouteIds:hits.map(r=>r.id),screenedDamageRouteIds:directScreened.map(r=>r.id),
   rootedProjectionIds:related.map(v=>v.id),projectionDamageRouteIds:damage.filter(r=>related.some(v=>v.id===r.recipient.id)).map(r=>r.id),
   disturbanceIds:disruptions.filter(d=>d.positions.includes(n.position)).map(d=>d.id),
   damageConfirmed:null};
 });
 const clusters=[];
 for(let i=0;i<pressures.length;i++)for(let j=i+1;j<pressures.length;j++){
  const a=pressures[i],b=pressures[j];
  if(a.position===b.position||a.element!==b.element)continue;
  const contacts=disruptions.filter(d=>link(a.position,b.position,d));
  const routesAt=damage.filter(r=>screened(r)&&[a.id,b.id].includes(r.actors[0].id));
  const destinations=uniq(routesAt.map(r=>r.recipient.id));
  const commonDestinations=destinations.filter(id=>[a,b].every(n=>routesAt.some(r=>r.recipient.id===id&&r.actors[0].id===n.id)));
  clusters.push({id:key(a.id,b.id),positions:[a.position,b.position],pressureNodeIds:[a.id,b.id],
   roles:[a.role,b.role],element:a.element,disturbanceIds:contacts.map(d=>d.id),punishmentIds:contacts.filter(d=>punishment.has(d.type)).map(d=>d.id),
   screenedDamageRouteIds:routesAt.map(r=>r.id),commonScreenedDestinations:commonDestinations,
   includesDay:[a.position,b.position].includes('day'),effective:null});
 }
 const seat=dayRoots.filter(h=>h.position==='day'&&h.role!=='residual');
 // Source-inspired contrast: both substantial controlling branch occurrences
 // share a punishment contact, one is the day seat, with original-day
 // substantial root at that seat and at least one screened damage route.
 // The conjunction is a research hypothesis, not a universal veto.
 const linked=clusters.filter(c=>c.includesDay&&c.punishmentIds.length&&c.screenedDamageRouteIds.length);
 const matched=completeHour&&monthSupports&&roots.length>0&&seat.length>0&&linked.length>0;
 return {version:CONFLICT_TOPOLOGY_VERSION,candidateId,target,formationState,
  targetRootCoverage:direct,unexposedByScreenedDirectContact:direct.filter(x=>!x.screenedDamageRouteIds.length).map(x=>x.rootId),
  pressureClusters:clusters,daySeat:{stage:daySeatStage,substantialOriginalRoots:seat},
  oppositionPrototype:{id:'linked-branch-pressure-with-seat-retention',status:!completeHour?'partial':matched?'matched':'unmatched',
   linkedClusterIds:linked.map(c=>c.id),premises:{monthSupports,targetRootObserved:roots.length>0,daySeatOriginalRootObserved:seat.length>0,linkedBranchPressureObserved:linked.length>0},
   hypotheticalConclusion:matched?'not-formed':null,validatedSufficiency:false,authority:false},
  conditionalFormationChanged:false,transformation:null,selectionAuthority:false};
}
