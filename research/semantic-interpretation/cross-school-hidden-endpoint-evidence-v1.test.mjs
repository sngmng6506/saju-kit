import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeConditionalJudgmentV4,selectConditionalJudgmentEvidenceV4,CONDITIONAL_JUDGMENT_V4_VERSION,projectHiddenEndpointEvidence} from 'saju-kit/service';
test('selected V4 projection: exact references, no new grounded routes, no chart recomputation',()=>{
 let contexts=0,rows=0;
 for(let i=0;i<36;i++){
 const r=analyzeConditionalJudgmentV4({birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_V4_VERSION});
 for(const s of r.synthesis.frames[0].scenarios){
 const p=selectConditionalJudgmentEvidenceV4(r,{frameIndex:0,activeLayers:s.activeLayers}),q=projectHiddenEndpointEvidence(p);
 assert.deepEqual(q.activeLayers,p.activeLayers);assert.equal(q.actualOutcome,null);
 const actors=new Set(q.actors.map(a=>a.actorId)),hidden=new Set(q.hidden.map(h=>h.id)),roots=new Set(q.roots.map(r=>r.id)),contacts=new Set(q.contacts.map(c=>c.id));
 for(const c of q.candidates){
 const original=p.legacy.legacy.candidates.find(x=>x.candidateId===c.candidateId);
 assert.equal(c.originalWitnesses,original.witnesses.length);assert.equal(Object.values(c.states).reduce((a,n)=>a+n,0),c.hiddenEndpointWitnesses);rows+=c.hiddenEndpointWitnesses;
 for(const w of c.contexts){
 const route=p.canonicalCandidates.find(x=>x.candidateId===c.candidateId).routes.find(x=>x.id===w.canonicalRouteId);
 assert.deepEqual(route.roles,w.roles);assert.equal(w.novelContext,true);assert.equal(w.actualEffect,null);assert.equal(w.actualAccess,null);assert.equal(w.projectionGrounded,false);
 for(const e of w.edges){assert.ok(actors.has(e.fromActorId));assert.ok(e.targetHiddenId?hidden.has(e.targetHiddenId):actors.has(e.toActorId));assert.ok(e.sourceRootIds.every(id=>roots.has(id)));assert.ok([...e.sourceCombinationIds,...e.targetBranchContactIds].every(id=>contacts.has(id)));}
 contexts++;
 }
 const only=projectHiddenEndpointEvidence(selectConditionalJudgmentEvidenceV4(r,{frameIndex:0,activeLayers:s.activeLayers,candidateId:c.candidateId}));
 assert.deepEqual(only.candidates,[c]);
 }
 }
 }
 assert.ok(rows>0);console.log('V57_HIDDEN_ENDPOINT_VIEW '+JSON.stringify({rows,contexts}));
});
test('invalid packet rejected and restricted packet empty',()=>{
 assert.throws(()=>projectHiddenEndpointEvidence({}));
 const r=analyzeConditionalJudgmentV4({birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun'],policy:CONDITIONAL_JUDGMENT_V4_VERSION});
 const p=projectHiddenEndpointEvidence(selectConditionalJudgmentEvidenceV4(r,{frameIndex:0}));
 assert.equal(p.status,'restricted');assert.deepEqual(p.candidates,[]);assert.deepEqual(p.actors,[]);
});

test('opt-in source command view preserves default target contexts and exact source refs',()=>{
 let rows=0,novel=0;
 for(let i=0;i<36;i++){
 const r=analyzeConditionalJudgmentV4({birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_V4_VERSION});
 for(const s of r.synthesis.frames[0].scenarios){
 const p=selectConditionalJudgmentEvidenceV4(r,{frameIndex:0,activeLayers:s.activeLayers}),legacy=projectHiddenEndpointEvidence(p),q=projectHiddenEndpointEvidence(p,{includeSourceCommand:true});
 assert.deepEqual(projectHiddenEndpointEvidence(p,{includeSourceCommand:false}),legacy);
 assert.equal(q.sourceCommandIncluded,true);
 const hidden=new Map(q.hidden.map(x=>[x.id,x])),actors=new Set(q.actors.map(x=>x.actorId)),variants=new Set(q.commandVariants.map(v=>v.id));
 for(const [j,c] of q.candidates.entries()){
 const {sourceCommand,...target}=c;assert.deepEqual(target,legacy.candidates[j]);
 assert.equal(Object.values(sourceCommand.states).reduce((a,n)=>a+n,0),sourceCommand.hiddenSourceWitnesses);
 rows+=sourceCommand.hiddenSourceWitnesses;
 for(const x of sourceCommand.contexts){
 const route=p.canonicalCandidates.find(a=>a.candidateId===c.candidateId).routes.find(a=>a.id===x.canonicalRouteId);
 assert.deepEqual(route.roles,x.roles);assert.equal(x.actualEffect,null);assert.equal(x.actualAccess,null);assert.equal(x.projectionGrounded,false);
 assert.ok(x.sources.every(h=>hidden.get(h.hiddenId)?.nativeActorId===h.actorId));assert.ok(x.variants.every(v=>variants.has(v.id)));
 for(const e of x.edges)if(e.sourceLayer==='visible')assert.ok(actors.has(e.fromActorId));
 assert.ok(x.bySource.some(v=>v.state==='all-listed-modes-exact'));novel++;
 }
 }
 }
 }
 assert.ok(rows>0);console.log('V57_HIDDEN_SOURCE_VIEW '+JSON.stringify({rows,novel}));
 assert.throws(()=>projectHiddenEndpointEvidence({},{includeSourceCommand:1}));
});
