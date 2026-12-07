// Same-chart sampled observations only; no inferred continuous persistence.
const key=x=>JSON.stringify(x);
export function snapshotTemporal(result){
 const v=result.temporalContext;
 if(v.status!=='diagnostic')return {status:'out-of-scope',features:[]};
 const pillars=new Map(result.packet.temporal.knowledge.layers.map(l=>[l.layer,l.pillar]));
 const seen=new Set();
 const features=v.rows.map((row,rowIndex)=>{
  const e=row.evidence,layers=[...row.layers].sort();
  // Existing natal route identity persists across changes of incoming pillar.
  // New bindings require the actual incoming pillars, not just transit slots.
  const identity=row.kind==='existing'?[row.kind,e.candidateId,row.natalRouteId,layers]:
   [row.kind,e.candidateId,e.ruleId,e.witnessId,e.threat??null,layers.map(l=>{if(!pillars.has(l))throw Error('missing transit pillar');return [l,pillars.get(l)];}),e.participants.map(p=>[p.role,p.actorId,p.stem])];
  const id=key(identity);
  if(seen.has(id))throw Error('duplicate snapshot identity');
  seen.add(id);
  return {id,rowIndex,kind:row.kind,candidateId:e.candidateId,domains:[...row.domains],content:structuredClone(row)};
 });
 return {status:'diagnostic',features};
}
export function compareTemporalSnapshots(before,after){
 const base={effectiveChange:null};
 if(before.status!=='diagnostic'||after.status!=='diagnostic')return {...base,status:'out-of-scope',appeared:[],disappeared:[],retained:[],modified:[]};
 const a=new Map(before.features.map(f=>[f.id,f])),b=new Map(after.features.map(f=>[f.id,f]));
 const appeared=[],disappeared=[],retained=[],modified=[];
 for(const [id,f] of b){
  const prior=a.get(id);
  if(!prior)appeared.push(id);
  else{retained.push(id);if(key(prior.content)!==key(f.content))modified.push(id);}
 }
 for(const id of a.keys())if(!b.has(id))disappeared.push(id);
 return {...base,status:'diagnostic',appeared,disappeared,retained,modified};
}
