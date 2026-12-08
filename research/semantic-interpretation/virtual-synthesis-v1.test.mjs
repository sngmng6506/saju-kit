import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeVirtualSynthesis,projectVirtualSynthesis,selectVirtualTarget,VIRTUAL_SYNTHESIS_VERSION,VIRTUAL_BRANCHES_CONVENTION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
const opts={policy:VIRTUAL_SYNTHESIS_VERSION,convention:VIRTUAL_BRANCHES_CONVENTION,birthBasis:'verified-chart'};
test('240 charts: target uniqueness, evidence closure, eligibility and selection',()=>{
 let count=0;
 for(let i=0;i<240;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%12===0?null:i%23,mm:i%12===0?null:0};
 const r=analyzeVirtualSynthesis({...opts,birth});
 assert.equal(new Set(r.targets.map(t=>t.branch)).size,r.targets.length);
 assert.equal(new Set(r.witnesses.map(w=>w.id)).size,r.witnesses.length);
 assert.deepEqual(r.targets.flatMap(t=>t.witnessIds).sort(),r.witnesses.map(w=>w.id).sort());
 for(const t of r.targets){
 count++;assert.equal(t.actualVirtualActor,null);assert.equal(t.independentEvidence,false);
 const w=r.witnesses.filter(w=>t.witnessIds.includes(w.id));
 assert.ok(w.every(x=>x.branch===t.branch&&x.natalPresence===t.natalPresence));
 assert.deepEqual(t.eligibleWitnessIds,w.filter(x=>x.eligibleVirtualScreen).map(x=>x.id));
 assert.ok(w.every(x=>x.sourceId===null||r.sources.some(s=>s.id===x.sourceId)));
 assert.ok(w.filter(x=>['pending-hour','unmet-repeat','incomplete-group'].includes(x.classification)).every(x=>!x.eligibleVirtualScreen));
 const q=selectVirtualTarget(r,t.branch);assert.deepEqual(q.witnesses,w);q.target.witnessIds.length=0;assert.ok(t.witnessIds.length);
 }
 }
 assert.ok(count>0);
});
test('projection, temporal closure, provisional scope',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0};
 const c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 const natal=analyzeVirtualSynthesis({...opts,birth});assert.deepEqual(projectVirtualSynthesis(c,opts),natal);
 const r=analyzeVirtualSynthesis({...opts,birth,transitLayers:['seun'],targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}]});
 assert.deepEqual(r.targets,natal.targets);assert.equal(r.frames.length,1);
 for(const t of r.frames[0].targets){const q=r.targets.find(q=>q.id===t.targetId);assert.ok(t.contacts.every(x=>q.witnessIds.includes(x.candidateId)));}
 const restricted=analyzeVirtualSynthesis({...opts,birth,birthBasis:'provisional-chart'});assert.deepEqual(restricted.targets,[]);assert.deepEqual(restricted.concealed.actors,[]);
});
