// Presentation-only summary of trusted request-local packet.
// No scoring, inference of efficacy, or re-ranking of competing readings.
export const INTERPRETATION_SUMMARY_VERSION='interpretation-summary-v1-preview';
const unique=xs=>[...new Set(xs)];
function grouped(rows,key,make){
 const groups=new Map();
 for(const row of rows){const k=key(row);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(row);}
 return [...groups.values()].map(make);
}
export function summarizeInterpretation(p){
 const j=p.judgment,t=p.temporal;
 const domains=Object.fromEntries(Object.entries(p.domains).map(([id,d])=>{
  const mechanisms=d.mechanismRefs.map(ref=>({ref,...p.evidence.mechanisms[ref]}));
  const objectives=d.objectiveRefs.map(ref=>({ref,...p.evidence.objectives[ref]}));
  return [id,{scope:d.scope,status:d.status,themes:d.themes.map(x=>({role:x.role,theme:x.theme,status:x.status})),
   mechanisms:grouped(mechanisms,m=>JSON.stringify([m.mechanism,m.kind,m.structuralState]),g=>({mechanism:g[0].mechanism,kind:g[0].kind,state:g[0].structuralState,evidenceRefs:g.map(m=>m.ref)})),
   objectives:grouped(objectives,o=>JSON.stringify([o.mechanism,o.priority,o.applicability??null]),g=>({mechanism:g[0].mechanism,priority:g[0].priority,applicability:g[0].applicability??null,evidenceRefs:g.map(o=>o.ref)})),
   actualOutcome:null}];
 }));
 const time=t?{status:t.status,daeun:structuredClone(t.daeun),layers:t.arrivals.map(l=>({layer:l.layer,pillar:l.pillar,arrivals:l.arrivals.map(a=>({stem:a.stem,location:a.location,role:a.role??null,tenGod:a.tenGod,stance:a.stance}))})),
  domains:Object.fromEntries(Object.entries(t.domains).map(([id,d])=>[id,{scope:d.scope,layers:d.layers.map(l=>({layer:l.layer,status:l.status,existingRuleIds:unique(l.existingRoutes.map(r=>r.ruleId)),newRuleIds:unique(l.newRoutes.map(r=>r.ruleId)),specialDirections:unique(l.specialSignals.map(s=>s.direction))})),jointRoutes:grouped(d.jointRoutes,r=>JSON.stringify([r.ruleId,r.kind,r.novelty,r.requiredTransitLayers]),g=>({ruleId:g[0].ruleId,kind:g[0].kind,novelty:g[0].novelty,requiredTransitLayers:[...g[0].requiredTransitLayers]})),actualOutcome:null}])),
  specialFormation:t.specialFormation.map(s=>({family:s.family,layer:s.layer,status:s.status,natalQualityHypothesis:s.natalQualityHypothesis,actualFormationChange:null})),actualImpact:null}:null;
 return {version:INTERPRETATION_SUMMARY_VERSION,sourceVersion:p.sourceVersion,status:p.status,natalStatus:p.natalStatus,
  judgment:{formation:{family:j.formation.family,status:j.formation.status,ordinaryApplicability:j.formation.ordinaryApplicability,candidates:j.formation.candidates.map(c=>({family:c.family,status:c.status}))},pattern:structuredClone(j.pattern),strength:j.strength,useful:structuredClone(j.useful),assistantActorId:j.assistant?.preferredActorId??null,favorableElements:[...j.favorableElements],unfavorableElements:[...j.unfavorableElements],mixedElements:[...j.mixedElements],followingQuality:j.followingQuality.map(q=>({family:q.family,qualityHypothesis:q.qualityHypothesis,status:q.status,actualQuality:null})),huaqiAlternatives:j.huaqiAlternatives.map(h=>({target:h.target,status:h.status,actualTransformation:null})),ordinaryAlternativeAvailable:p.ordinaryAlternative!==null},
  domains,temporal:time,evidencePolicy:'summary-only-use-full-packet-for-conditions-and-witnesses',empiricallyValidated:false,independentlyValidated:false,limitations:[...p.limitations]};
}
