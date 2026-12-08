import assert from 'node:assert/strict';
import {createUnifiedEvidenceIndex,resolveUnifiedEvidence,analyzeUnifiedExplanation,restoreUnifiedTemporal,UNIFIED_EXPLANATION_VERSION,analyzePerspectiveSynthesisExplanation,PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION,analyzeTemporalExplanationTimeline,TEMPORAL_EXPLANATION_TIMELINE_VERSION,analyzeChartService,CHART_SERVICE_VERSION} from 'saju-kit/service';
const evidence={references:0,temporal:0,restricted:0};
function auditEvidence(u){
 const index=createUnifiedEvidenceIndex(u);
 assert.deepEqual(index,createUnifiedEvidenceIndex(JSON.parse(JSON.stringify(u))));
 assert.equal(new Set(index.references.map(r=>r.id)).size,index.references.length);
 assert.equal(new Set(index.references.map(r=>JSON.stringify(r.path))).size,index.references.length);
 assert.equal(resolveUnifiedEvidence(u,index,'U0'),null);
 for(const r of index.references){const value=r.path.reduce((o,k)=>o[k],u);assert.deepEqual(resolveUnifiedEvidence(u,index,r.id),value);assert.notEqual(value,null);if(r.kind==='temporal')evidence.temporal++;}
 if(u.natal.packet.status==='restricted'){assert.ok(index.references.every(r=>['limitation','structural'].includes(r.kind)));assert.ok(index.references.filter(r=>r.kind==='structural').every(r=>r.path.join('.')==='chart.pillars'));evidence.restricted++;}
 evidence.references+=index.references.length;
 return index;
}
const counts={charts:0,temporalFrames:0,roundTrips:0,packetRefs:0,sectionRefs:0,separateBytes:0,unifiedBytes:0};
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
const targets=[1,6,12].map(m=>({y:2026,m,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}));
for(const y of [1980,1990,2000,2010])for(const m of [1,4,7,10])for(const gender of ['남','여']){
 const input={birth:{y,m,d:15,hh:12,mm:0},birthBasis:'verified-chart',gender};
 const n=analyzePerspectiveSynthesisExplanation({...input,policy:PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION});
 const t=analyzeTemporalExplanationTimeline({...input,targets,policy:TEMPORAL_EXPLANATION_TIMELINE_VERSION});
 const chart=analyzeChartService({...input,include:['structure'],policy:CHART_SERVICE_VERSION});
 const u=analyzeUnifiedExplanation({...input,targets,policy:UNIFIED_EXPLANATION_VERSION});
 const index=auditEvidence(u);
 for(const [i,f] of u.temporal.frames.entries())for(const k of ['rows','dependencies','alternatives']){
  const refs=index.references.filter(r=>r.path.slice(0,-1).join('.')===['temporal','frames',i,'temporalContext',k].join('.'));
  assert.equal(refs.length,f.status==='diagnostic'?f.temporalContext[k].length:0);
 }
 assert.deepEqual(u.natal,n);
 assert.deepEqual(u.chart,{pillars:chart.pillars,completeHour:chart.completeHour,structure:chart.modules.structure});
 assert.deepEqual(restoreUnifiedTemporal(JSON.parse(JSON.stringify(u))),t);
 assert.equal(u.actualOutcome,null);assert.equal(u.selectionAuthority,false);
 for(const k of u.natalReferences.packet){assert.ok(!Object.hasOwn(u.temporal.shared.packet,k));assert.deepEqual(n.packet[k],t.shared.packet[k]);}
 for(const k of u.natalReferences.sections){assert.ok(!Object.hasOwn(u.temporal.shared,k));assert.deepEqual(n[k],t.shared[k]);}
 counts.charts++;counts.temporalFrames+=targets.length;counts.roundTrips++;counts.packetRefs+=u.natalReferences.packet.length;counts.sectionRefs+=u.natalReferences.sections.length;
 counts.separateBytes+=bytes({chart:u.chart,natal:n,temporal:t});counts.unifiedBytes+=bytes(u);
}
const input={birth:{y:1990,m:5,d:15,hh:12,mm:0},birthBasis:'verified-chart',policy:UNIFIED_EXPLANATION_VERSION};
const natal=analyzeUnifiedExplanation(input);
auditEvidence(natal);assert.equal(restoreUnifiedTemporal(natal),null);assert.deepEqual(natal.natalReferences,{packet:[],sections:[]});
const provisional=analyzeUnifiedExplanation({...input,birthBasis:'provisional-chart',targets});
auditEvidence(provisional);assert.equal(provisional.natal.packet.status,'restricted');assert.deepEqual(provisional.natal.routeContext.views,[]);
assert.deepEqual(restoreUnifiedTemporal(provisional),analyzeTemporalExplanationTimeline({...input,birthBasis:'provisional-chart',targets,policy:TEMPORAL_EXPLANATION_TIMELINE_VERSION}));
for(const options of [{targets:[]},{target:targets[0]},{policy:PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION},{targets:[targets[0],targets[0]]}])assert.throws(()=>analyzeUnifiedExplanation({...input,...options}));
assert.ok(counts.packetRefs>0);
console.log('V35_UNIFIED '+JSON.stringify({...counts,evidence}));
