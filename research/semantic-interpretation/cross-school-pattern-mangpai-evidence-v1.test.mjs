import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternMangpaiEvidence,PATTERN_MANGPAI_EVIDENCE_VERSION,MANGPAI_CONVENTION} from 'saju-kit/service';
const opts={policy:PATTERN_MANGPAI_EVIDENCE_VERSION,convention:MANGPAI_CONVENTION,partition:'day-only',birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun']};
test('36 charts: exact directed work tuples and separate threat/helper references',()=>{
 let links=0,workRefs=0,rescueRefs=0,roleRefs=0;
 for(let i=0;i<36;i++){
 const birth={y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzePatternMangpaiEvidence({...opts,birth,partition:i%2?'day-hour':'day-only'}),p=r.pattern.frames[0],m=r.mangpai.frames[0],f=r.frames[0];
 const foundation=r.mangpai.natal.grounding.work.foundation;
 const expected=(edges)=>edges.flatMap(e=>m.workCandidates.filter(a=>a.bodyActorId===e.from&&a.useActorId===e.to&&a.kind===e.kind));
 assert.equal(f.links.length,p.candidates.flatMap(c=>c.rules.flatMap(q=>q.witnesses.filter(w=>w.scope==='arrival-assisted'))).length);
 for(const l of f.links){
 const c=p.candidates.find(c=>c.candidateId===l.candidateId),q=c.rules.find(q=>q.ruleId===l.ruleId),w=q.witnesses.find(w=>w.id===l.witnessId);
 assert.equal(l.independentEvidence,false);assert.equal(l.actualEffect,null);
 assert.deepEqual(l.requiredTransitLayers,w.requiredTransitLayers);
 assert.deepEqual(l.roleRefs.map(a=>[a.patternRole,a.actorId]),Object.entries(w.roles));
 for(const a of l.roleRefs){
 const n=foundation.actors.find(n=>n.id===a.actorId);
 if(n){assert.equal(a.domain,n.domain);assert.deepEqual(a.roleOptions,n.roleOptions);}
 else {assert.ok(p.arrivals.some(n=>n.id===a.actorId));assert.equal(a.domain,'external-transit');}
 assert.equal(a.actualRole,null);
 }
 const refs=expected(w.edges);
 assert.deepEqual(l.workRefs.map(a=>a.workId),refs.map(a=>a.id));
 for(let j=0;j<refs.length;j++){
 const a=l.workRefs[j],b=refs[j];
 assert.equal(a.graphEdgeId,b.edgeId);assert.equal(a.actualWork,null);
 assert.deepEqual(a.minimalLayerSets.map(s=>[...s].sort()),[[...new Set([...w.requiredTransitLayers,...b.requiredTransitLayers])].sort()]);
 }
 if(q.kind==='rescue'&&w.roles.helper){
 const t=c.rules.find(t=>t.ruleId===q.threatRuleId).witnesses.find(t=>t.id===w.threatWitnessId);
 assert.equal(l.rescueReview.threatWitnessId,t.id);
 assert.deepEqual(l.rescueReview.threatWorkRefs.map(a=>a.workId),expected(t.edges.filter(e=>e.kind==='control')).map(a=>a.id));
 assert.deepEqual(l.rescueReview.helperWorkRefs,l.workRefs.filter(a=>a.fromActorId===w.roles.helper||a.toActorId===w.roles.helper));
 assert.equal(l.rescueReview.actualRecovery,null);rescueRefs++;
 }else assert.equal(l.rescueReview,null);
 links++;workRefs+=refs.length;roleRefs+=l.roleRefs.length;
 }
 }
 assert.ok(links>0&&workRefs>0&&roleRefs>0);
 console.log('V50_PATTERN_MANGPAI '+JSON.stringify({links,workRefs,rescueRefs,roleRefs}));
});
test('restricted birth and explicit partition',()=>{
 const birth={y:1990,m:3,d:15,hh:12,mm:0};
 const r=analyzePatternMangpaiEvidence({...opts,birth,birthBasis:'provisional-chart'});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].links,[]);
 assert.throws(()=>analyzePatternMangpaiEvidence({...opts,birth,partition:undefined}));
});
