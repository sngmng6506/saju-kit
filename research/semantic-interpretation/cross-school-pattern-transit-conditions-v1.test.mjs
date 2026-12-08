import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternTransitConditions,PATTERN_TRANSIT_CONDITIONS_VERSION} from 'saju-kit/service';
const opts={policy:PATTERN_TRANSIT_CONDITIONS_VERSION,birthBasis:'verified-chart',transitLayers:['seun','wolun'],targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}]};
test('24 charts: exact natal replay, arrival role and rescue closure',()=>{
 let additions=0;
 for(let i=0;i<24;i++){
 const r=analyzePatternTransitConditions({...opts,birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 const f=r.frames[0],ids=new Set([...r.natalActors,...f.arrivals].map(a=>a.id));
 for(const c of f.candidates)for(const q of c.rules){
 const baseline=r.candidates.find(x=>x.candidateId===c.candidateId).rules.find(x=>x.ruleId===q.ruleId);
 assert.deepEqual(q.natalWitnessIds,baseline.witnesses.map(w=>w.id));
 assert.deepEqual(q.newWitnessIds,q.witnesses.filter(w=>w.requiredTransitLayers.length).map(w=>w.id));
 for(const w of q.witnesses){
 assert.ok(Object.values(w.roles).every(id=>ids.has(id)));assert.equal(w.effective,null);
 if(q.kind==='rescue'){const threat=c.rules.find(x=>x.ruleId===q.threatRuleId).witnesses.find(x=>x.id===w.threatWitnessId);assert.ok(threat);for(const [role,id] of Object.entries(threat.roles))assert.equal(w.roles[role],id);}
 }
 additions+=q.newWitnessIds.length;
 }
 }
 assert.ok(additions>0);
});
test('provisional scope does not invent actors',()=>{
 const r=analyzePatternTransitConditions({...opts,birthBasis:'provisional-chart',birth:{y:1990,m:3,d:15,hh:12,mm:0}});
 assert.deepEqual(r.candidates,[]);assert.deepEqual(r.frames[0].candidates,[]);assert.deepEqual(r.frames[0].arrivals,[]);
});
