import assert from 'node:assert/strict';
import {analyzeUnifiedExplanation,UNIFIED_EXPLANATION_VERSION,createUnifiedEvidenceIndex,resolveUnifiedEvidence,selectUnifiedTopicEvidence,unifiedExplanationTopics,UNIFIED_TOPIC_VERSION} from 'saju-kit/service';
const counts={charts:0,packets:0,refs:0,domainSeeds:0,closureRoutes:0,restricted:0,sourceBytes:0,topicBytes:0};
const targets=[1,6,12].map(m=>({y:2026,m,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}));
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
const domains=['wealth','career','social','relationships','disposition','learning'];
for(const y of [1980,1990,2000])for(const m of [1,4,7,10]){
 const u=analyzeUnifiedExplanation({birth:{y,m,d:15,hh:12,mm:0},birthBasis:'verified-chart',gender:'남',targets,policy:UNIFIED_EXPLANATION_VERSION});
 const ix=createUnifiedEvidenceIndex(u);counts.charts++;
 for(const topic of unifiedExplanationTopics){
  const s=selectUnifiedTopicEvidence(u,{topic,frameIndices:[1],policy:UNIFIED_TOPIC_VERSION});
  assert.equal(s.selectionAuthority,false);assert.equal(s.semanticValidation,false);
  assert.equal(new Set(s.evidence.map(r=>r.id)).size,s.evidence.length);
  for(const r of s.evidence){assert.deepEqual(r.value,resolveUnifiedEvidence(u,ix,r.id));if(r.frameIndex!==undefined)assert.equal(r.frameIndex,1);assert.notEqual(r.scope,'transition');}
  if(domains.includes(topic)){
   const expected=u.natal.domainContext.candidates.flatMap(c=>c.routes.filter(r=>r.domains.includes(topic)));
   assert.deepEqual(new Set(s.topicRouteIds),new Set(expected.map(r=>r.routeId)));
   const candidates=new Set([...expected.map(r=>r.candidateId),...u.temporal.frames[1].temporalContext.rows.filter(r=>r.domains.includes(topic)).map(r=>r.evidence.candidateId)]);
   assert.deepEqual(new Set(s.candidateIds),candidates);
   const routeRefs=s.evidence.filter(r=>r.path.slice(0,3).join('.')==='natal.packet.routes');
   const routes=u.natal.packet.routes.filter(r=>candidates.has(r.candidateId));
   assert.deepEqual(routeRefs.map(r=>r.value.id),routes.map(r=>r.id));
   const ids=new Set(routes.map(r=>r.id));
   assert.deepEqual(s.evidence.filter(r=>r.path.slice(0,3).join('.')==='natal.packet.conditions').map(r=>r.value),u.natal.packet.conditions.filter(r=>ids.has(r.routeId)));
   assert.deepEqual(s.evidence.filter(r=>r.path.slice(0,3).join('.')==='natal.packet.recoveryLinks').map(r=>r.value),u.natal.packet.recoveryLinks.filter(r=>ids.has(r.recoveryId)||ids.has(r.threatId)));
   counts.domainSeeds+=expected.length;counts.closureRoutes+=routes.length;
   counts.sourceBytes+=bytes(u);counts.topicBytes+=bytes(s);
  }
  counts.packets++;counts.refs+=s.evidence.length;
 }
}
const input={birth:{y:1990,m:5,d:15,hh:12,mm:0},birthBasis:'provisional-chart',targets,policy:UNIFIED_EXPLANATION_VERSION};
const u=analyzeUnifiedExplanation(input);
for(const topic of unifiedExplanationTopics){const s=selectUnifiedTopicEvidence(u,{topic,policy:UNIFIED_TOPIC_VERSION});assert.ok(s.evidence.every(r=>r.kind==='limitation'||r.path.join('.')==='chart.pillars'));counts.restricted++;}
for(const options of [{topic:'unknown'},{topic:'wealth',frameIndices:[-1]},{topic:'wealth',frameIndices:[0,0]}])assert.throws(()=>selectUnifiedTopicEvidence(u,{...options,policy:UNIFIED_TOPIC_VERSION}));
assert.ok(counts.domainSeeds>0);
console.log('V35_TOPIC '+JSON.stringify(counts));
