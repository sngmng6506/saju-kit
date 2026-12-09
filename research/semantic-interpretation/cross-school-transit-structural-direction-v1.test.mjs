import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTransitStructuralDirection,TRANSIT_STRUCTURAL_DIRECTION_VERSION} from 'saju-kit/service';
const opts={policy:TRANSIT_STRUCTURAL_DIRECTION_VERSION,birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun']};
const key=w=>JSON.stringify([w.ruleId,w.witnessId]),setKey=x=>JSON.stringify([...x].sort()),met=w=>w.screen==='root-contact-screen-met';
test('36 charts: exact additions and screen transitions, marginal layer contexts',()=>{
 let comparisons=0,changes=0,mixed=0,contextDependent=0,edgeChanges=0;
 for(let i=0;i<36;i++){
 const birth={y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeTransitStructuralDirection({...opts,birth}),f=r.frames[0],source=r.review.frames[0],bySet=new Map(source.scenarios.map(s=>[setKey(s.activeLayers),s]));
 const n=f.layerSensitivity.length;
 assert.equal(f.layerComparisons.length,n*2**(n-1));
 for(const q of [f.baselineToCurrent,...f.layerComparisons]){
 const a=bySet.get(setKey(q.fromLayers)),b=bySet.get(setKey(q.toLayers));
 assert.ok(a&&b);assert.equal(q.actualOutcome,null);
 for(const c of q.candidates){
 const before=a.candidates.find(x=>x.candidateId===c.candidateId),after=b.candidates.find(x=>x.candidateId===c.candidateId);
 const old=new Map(before.witnesses.map(w=>[key(w),w]));
 const expected=after.witnesses.flatMap(w=>{const p=old.get(key(w));return !p?[[key(w),'new-structure']]:met(p)!==met(w)?[[key(w),met(w)?'screen-gained':'screen-lost']]:[];});
 assert.deepEqual(c.changes.map(w=>[key(w),w.change]),expected);
 const directions=c.changes.map(w=>w.kind==='damage'?(w.change==='screen-lost'?'support-side':'damage-side'):(w.change==='screen-lost'?'damage-side':'support-side'));
 assert.deepEqual(c.changes.map(w=>w.direction),directions);
 const support=directions.includes('support-side'),damage=directions.includes('damage-side');
 assert.equal(c.structuralDirection,support&&damage?'mixed-observed-changes':support?'support-side-observed-changes':damage?'damage-side-observed-changes':q.completeScope?'no-classified-change':'unresolved');
 assert.equal(c.actualFavorability,null);
 for(const t of c.rescueCoverage){
 const prev=before.threats.find(x=>key(x.threat)===key(t.threat)),next=after.threats.find(x=>key(x.threat)===key(t.threat));
 assert.deepEqual(t.addedRescueRefs,next.rescueRefs.filter(w=>!prev?.rescueRefs.some(p=>key(p)===key(w))));
 assert.deepEqual(t.lostScreenRefs,(prev?.screenMetRescueRefs??[]).filter(w=>!next.screenMetRescueRefs.some(p=>key(p)===key(w))));
 }
 changes+=c.changes.length;if(support&&damage)mixed++;
 }
 for(const e of q.edgeChanges){
 const old=a.edges.find(x=>x.id===e.edgeId),now=b.edges.find(x=>x.id===e.edgeId);
 assert.deepEqual(e.lostSourceRootIds,old.sourceRootIds.filter(id=>!now.sourceRootIds.includes(id)));
 assert.deepEqual(e.gainedTargetRootIds,now.targetRootIds.filter(id=>!old.targetRootIds.includes(id)));
 }
 edgeChanges+=q.edgeChanges.length;comparisons++;
 }
 for(const l of f.layerSensitivity)for(const c of l.candidates){
 assert.equal(c.contexts.length,2**(n-1));assert.equal(c.contextDependent,new Set(c.contexts.map(x=>x.direction)).size>1);
 if(c.contextDependent)contextDependent++;
 }
 }
 assert.ok(comparisons>0&&changes>0&&mixed>0&&contextDependent>0);
 console.log('V51_STRUCTURAL_DIRECTION '+JSON.stringify({comparisons,changes,mixed,contextDependent,edgeChanges}));
});
test('restricted scope and no fabricated favorability',()=>{
 const r=analyzeTransitStructuralDirection({...opts,birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart'});
 assert.equal(r.status,'restricted');assert.equal(r.frames[0].baselineToCurrent,null);assert.deepEqual(r.frames[0].layerComparisons,[]);
});
