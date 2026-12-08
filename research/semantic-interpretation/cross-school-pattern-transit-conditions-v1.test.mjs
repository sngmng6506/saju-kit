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

test('route exposure retains natal witnesses and exact rescue alternative dependencies',()=>{
 let reviews=0,exposures=0;
 for(let i=0;i<24;i++){
 const r=analyzePatternTransitConditions({...opts,birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 const f=r.frames[0],byActor=new Map(f.exposure.map(x=>[x.actorId,x])),arrivals=new Set(f.arrivals.map(a=>a.id));
 assert.equal(byActor.size,r.natalActors.length);
 for(const x of f.exposure){
 assert.ok([...x.pressureArrivalIds,...x.supportArrivalIds,...x.combinationArrivalIds].every(id=>arrivals.has(id)));
 assert.equal(x.actualRoleLoss,null);
 if(x.reviewState==='exposure-observed')exposures++;
 }
 for(const c of f.candidates)for(const v of c.routeReviews){
 const q=c.rules.find(x=>x.ruleId===v.ruleId),w=q.witnesses.find(x=>x.id===v.witnessId);
 assert.equal(w.scope,'natal');
 assert.deepEqual(v.exposedActorIds,v.actorIds.filter(id=>byActor.get(id).reviewState==='exposure-observed'));
 for(const id of v.sameRuleArrivalAlternativeIds){
 const a=q.witnesses.find(x=>x.id===id);assert.equal(a.scope,'arrival-assisted');
 if(v.kind==='rescue')assert.equal(a.threatWitnessId,w.threatWitnessId);
 }
 assert.equal(v.actualFailure,null);reviews++;
 }
 }
 assert.ok(reviews>0&&exposures>0);
});

test('minimum layer dependencies match independent exhaustive subset oracle per exact threat',()=>{
 let observed=0,rescues=0,unknown=0;
 for(let i=0;i<48;i++){
 const r=analyzePatternTransitConditions({...opts,transitLayers:['daeun','seun','wolun','ilun'],gender:i%3===0?undefined:'남',birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 const f=r.frames[0],available=f.layers.filter(l=>l.pillar).map(l=>l.id),complete=r.completeHour&&!f.missingLayers.length;
 const subsets=Array.from({length:2**available.length},(_,m)=>available.filter((_,j)=>m&(1<<j)));
 const subset=(a,b)=>a.every(l=>b.includes(l));
 const check=(d,ws)=>{
 const feasible=subsets.filter(s=>ws.some(w=>subset(w.requiredTransitLayers,s)));
 const minima=feasible.filter(s=>!feasible.some(t=>t.length<s.length&&subset(t,s)));
 const norm=xs=>xs.map(s=>JSON.stringify([...s].sort())).sort();
 assert.deepEqual(norm(d.minimalLayerSets),norm(minima));
 assert.deepEqual(d.witnessIds,ws.map(w=>w.id));
 assert.deepEqual([...d.necessaryLayers].sort(),available.filter(l=>minima.length&&minima.every(s=>s.includes(l))).sort());
 assert.equal(d.natalSufficient,minima.some(s=>!s.length));
 assert.equal(d.jointOnly,minima.length>0&&minima.every(s=>s.length>1));
 assert.equal(d.observed,ws.length?true:complete?false:null);assert.equal(d.actualEffect,null);
 if(ws.length)observed++;if(d.observed===null)unknown++;
 };
 for(const c of f.candidates)for(const q of c.rules){
 check(q.dependencies.all,q.witnesses);check(q.dependencies.arrivals,q.witnesses.filter(w=>w.scope==='arrival-assisted'));
 const threats=q.kind==='rescue'?c.rules.find(t=>t.ruleId===q.threatRuleId).witnesses:[];
 assert.deepEqual(q.dependencies.byThreat.map(x=>x.threatWitnessId),threats.map(x=>x.id));
 for(const t of threats){
 const d=q.dependencies.byThreat.find(x=>x.threatWitnessId===t.id),ws=q.witnesses.filter(w=>w.threatWitnessId===t.id);
 assert.deepEqual(d.threatRequiredLayers,t.requiredTransitLayers);
 check(d.all,ws);check(d.arrivals,ws.filter(w=>w.scope==='arrival-assisted'));
 assert.ok(d.all.minimalLayerSets.every(s=>subset(t.requiredTransitLayers,s)));rescues++;
 }
 }
 }
 assert.ok(observed>0&&rescues>0&&unknown>0);
});
