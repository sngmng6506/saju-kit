// Research-only candidate-local links. New witnesses are not proven replacements.
const key=(c,r)=>JSON.stringify([c,r.ruleId,r.witnessId]);
export function linkTemporalAlternatives(packet,compound,view){
 if(view.status!=='diagnostic')return [];
 const natal=new Map(packet.routes.map(r=>[key(r.candidateId,r),r]));
 const created=view.rows.map((r,i)=>({r,i})).filter(({r})=>r.kind!=='existing');
 const temporal=new Map();
 for(const {r,i} of created){const k=key(r.evidence.candidateId,r.evidence);if(temporal.has(k))throw Error('duplicate temporal witness');temporal.set(k,i);}
 const out=[];
 for(const {r,i} of created){
  const e=r.evidence,c=compound.candidates.find(x=>x.candidateId===e.candidateId);
  if(!c)throw Error('unbound temporal candidate');
  const base={rowIndex:i,candidateId:e.candidateId,requiredTransitLayers:[...r.layers],actualImpact:null,replacementConfirmed:null};
  if(e.kind==='rescue'&&e.threat){
   const k=key(e.candidateId,e.threat),n=natal.get(k),t=temporal.get(k);
   const threat=n?{kind:'natal',routeId:n.id}:t!==undefined?{kind:'temporal',rowIndex:t}:null;
   const dependencies=[];
   if(n){
    c.dependencies.forEach((d,j)=>{if(d.recoveryLosses.some(g=>g.threat.routeId===n.id))dependencies.push({kind:'single',index:j});});
    c.pairDependencies.forEach((d,j)=>{if(d.groups.some(g=>g.kind==='recovery'&&g.threat.routeId===n.id))dependencies.push({kind:'pair',index:j});});
   }
   out.push({...base,kind:'rescue-threat',threat,dependencies});
  }else if(e.kind==='support'){
   // Only same native rule and exact target actor; never infer from shared domain.
   const target=e.participants.find(p=>p.role==='target')?.actorId;
   const matches=target?packet.routes.filter(n=>n.candidateId===e.candidateId&&n.kind==='support'&&n.ruleId===e.ruleId&&n.participants?.target?.id===target).map(n=>n.id):[];
   const ids=new Set(matches),dependencies=[];
   c.dependencies.forEach((d,j)=>{if(d.supportLosses.some(g=>g.lost.some(x=>ids.has(x.routeId))))dependencies.push({kind:'single',index:j});});
   c.pairDependencies.forEach((d,j)=>{if(d.groups.some(g=>g.kind==='support'&&g.routes.some(x=>ids.has(x.routeId))))dependencies.push({kind:'pair',index:j});});
   out.push({...base,kind:'same-rule-target-support',natalRouteIds:matches,dependencies});
  }
 }
 return out;
}
