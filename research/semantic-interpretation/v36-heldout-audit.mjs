import assert from 'node:assert/strict';
import {interpretDomainRoute} from '../../src/features/interpretation/domain-route-context-v1.js';
import {outcomeRules} from '../../src/features/pattern/outcome-rules.js';
const extensionRules=["officer-wealth-resource-support-loss","officer-branch-output-damage","officer-branch-resource-rescue","blade-hidden-controller-combine-output","blade-hidden-controller-resource-control","officer-combine-hurting","killing-combine-resource","peer-group-output-wealth","peer-group-output-projection","peer-officer-killing-mix","peer-combine-killing-preserve-officer","peer-food-controls-killing-preserve-officer"];
const nativeIds=[...new Set([...['officer','wealth','resource','food','killing','hurting-officer','blade','peer'].flatMap(f=>outcomeRules(f).map(r=>r.id)),...extensionRules,'resource-secondary-officer-damage','resource-secondary-officer-resource-rescue','wealth-secondary-officer-damage','wealth-secondary-officer-resource-rescue','resource-output-regulation','resource-wealth-regulation','blade-food-regulation','killing-food-regulation','blade-hidden-controller-damage','hurting-winter-metal-water-officer-exception'])];
for(const ruleId of nativeIds)assert.ok(interpretDomainRoute({id:ruleId,candidateId:'fixture',ruleId,kind:'damage',state:'unresolved',conditions:[],threat:null,source:null}),ruleId);

import {analyzeUnifiedExplanation,UNIFIED_EXPLANATION_VERSION,createUnifiedEvidenceIndex,selectUnifiedTopicEvidence,UNIFIED_TOPIC_VERSION,restoreUnifiedTemporal} from 'saju-kit/service';
// Deterministic different-date panel, not an independent expert-labelled set.
const counts={charts:0,statuses:{},routes:0,conditions:0,linkedRecoveries:0,compoundCandidates:0,temporalFrames:0,diagnosticFrames:0,temporalRows:0,topicPackets:0,topicClosureRoutes:0,topicClosureConditions:0,topicClosureRecoveries:0,missingTransitionFeatures:0,missingFrameCalendar:0,missingPerspectiveGraph:0};
const boundaryBirth={y:1990,m:5,d:15,hh:23,mm:30};
assert.throws(()=>analyzeUnifiedExplanation({birth:boundaryBirth,birthBasis:'verified-chart',policy:UNIFIED_EXPLANATION_VERSION}),e=>e.code==='day-boundary'||/23시/.test(e.message));
const domains=['wealth','career','social','relationships','disposition','learning'];
const target=(y,m,d)=>({y,m,d,hh:9,mm:17,timeBasis:'UTC+09:00'});
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60};
 let u;try{u=analyzeUnifiedExplanation({birth,birthBasis:'verified-chart',gender:i%2?'여':'남',targets:[target(2025,3,8),target(2026,9,23)],policy:UNIFIED_EXPLANATION_VERSION});}catch(e){throw Error('heldout index '+i+' '+JSON.stringify(birth)+': '+e.message,{cause:e});}
 const p=u.natal.packet,t=restoreUnifiedTemporal(u),ix=createUnifiedEvidenceIndex(u);
 counts.charts++;counts.statuses[p.status]=(counts.statuses[p.status]??0)+1;
 const routes=new Map(p.routes.map(r=>[r.id,r]));
 assert.equal(routes.size,p.routes.length);
 counts.routes+=routes.size;
 for(const c of p.conditions){assert.ok(routes.has(c.routeId));counts.conditions++;}
 for(const l of p.recoveryLinks)if(l.status==='linked'){
  const a=routes.get(l.recoveryId),b=routes.get(l.threatId);
  assert.ok(a&&b);assert.equal(a.candidateId,b.candidateId);assert.equal(a.kind,'rescue');assert.equal(b.kind,'damage');counts.linkedRecoveries++;
 }
 for(const c of u.natal.compound.candidates){
  counts.compoundCandidates++;
  for(const ref of c.routeDictionary){assert.equal(routes.get(ref.routeId)?.candidateId,c.candidateId);assert.equal(routes.get(ref.routeId)?.state,ref.state);}
  for(const mode of ['observed','supportedOnly'])for(const plan of c.allocation[mode]?.frontier??[]){
   for(const j of [plan.support,...plan.rescues])assert.ok(c.routeDictionary[j]);
   for(const js of Object.values(plan.obligations))for(const j of js)assert.ok(j>=0&&j<c.obligationDictionary.length);
  }
 }
 for(const [j,f] of t.frames.entries()){
  counts.temporalFrames++;
  const packet={...t.shared.packet,...f.packet};
  if(packet.temporal&&!ix.references.some(r=>r.kind==='temporal'&&(r.scope==='shared-temporal'||r.frameIndex===j)&&r.path.at(-1)==='temporal'))counts.missingFrameCalendar++;
  if(f.status!=='diagnostic')continue;
  counts.diagnosticFrames++;
  const rows=f.temporalContext.rows;counts.temporalRows+=rows.length;
  for(const feature of f.features)assert.ok(rows[feature.rowIndex]);
  for(const a of f.temporalContext.alternatives){assert.ok(rows[a.rowIndex]);assert.equal(rows[a.rowIndex].evidence.candidateId,a.candidateId);if(a.threat?.kind==='temporal'){assert.ok(rows[a.threat.rowIndex]);assert.equal(rows[a.threat.rowIndex].evidence.candidateId,a.candidateId);}}
  for(const d of f.temporalContext.dependencies)for(const c of d.contacts){assert.equal(rows[c.rowIndex].evidence.candidateId,d.candidateId);for(const k of c.signalIndices)assert.ok(rows[c.rowIndex].evidence.signals[k]);}
 }
 for(const topic of [...domains,'temporal','perspectives']){
  const s=selectUnifiedTopicEvidence(u,{topic,policy:UNIFIED_TOPIC_VERSION,frameIndices:[0,1]});
  counts.topicPackets++;
  if(topic==='perspectives'&&u.natal.reference.graph&&!s.evidence.some(e=>e.path.join('.')==='natal.reference.graph'))counts.missingPerspectiveGraph++;
  if(domains.includes(topic)){
   const candidates=new Set(s.candidateIds),ids=new Set(p.routes.filter(r=>candidates.has(r.candidateId)).map(r=>r.id));
   const selected=(k)=>s.evidence.filter(e=>e.path.slice(0,3).join('.')==='natal.packet.'+k).map(e=>e.value);
   assert.deepEqual(selected('routes').map(r=>r.id),[...ids]);counts.topicClosureRoutes+=ids.size;
   const conditions=p.conditions.filter(c=>ids.has(c.routeId));assert.deepEqual(selected('conditions'),conditions);counts.topicClosureConditions+=conditions.length;
   const links=p.recoveryLinks.filter(l=>ids.has(l.recoveryId)||ids.has(l.threatId));assert.deepEqual(selected('recoveryLinks'),links);counts.topicClosureRecoveries+=links.length;
  }
  // Audit whether referenced feature identities can be resolved from the
  // selected packet alone. Report gaps rather than silently inventing facts.
  for(const e of s.evidence.filter(e=>e.scope==='transition')){
   const d=e.value,all=new Set(s.evidence.filter(x=>x.path[0]==='temporal'&&x.path[3]==='features').map(x=>x.value.id));
   for(const id of new Set([...d.appeared,...d.disappeared,...d.retained,...d.modified]))if(!all.has(id))counts.missingTransitionFeatures++;
   for(const x of s.evidence.filter(x=>x.path[0]==='temporal'&&x.path[3]==='features')){
    assert.ok(s.evidence.some(q=>q.path.join('.')===['temporal','frames',x.frameIndex,'temporalContext','rows',x.value.rowIndex].join('.')));
   }
   const rescues=new Set(s.evidence.filter(x=>x.path[0]==='temporal'&&x.path[3]==='rescues').map(x=>x.value.id));
   for(const id of [...d.rescues.appeared,...d.rescues.disappeared,...d.rescues.retained,...d.rescues.modified])assert.ok(rescues.has(id));
  }
 }
}
assert.ok(counts.routes>0&&counts.diagnosticFrames>0);
assert.equal(counts.missingTransitionFeatures,0);assert.equal(counts.missingFrameCalendar,0);assert.equal(counts.missingPerspectiveGraph,0);
console.log('V36_HELDOUT '+JSON.stringify({...counts,catalogRules:nativeIds.length}));
