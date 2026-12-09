import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeStrengthUsefulEvidence,STRENGTH_USEFUL_EVIDENCE_VERSION} from 'saju-kit/service';
const opts={policy:STRENGTH_USEFUL_EVIDENCE_VERSION,birthBasis:'verified-chart'};
test('24 charts: branch membership, source group preservation and exact requirement context',()=>{
 let branches=0,groups=0,mixed=0,assistantRefs=0;
 for(let i=0;i<24;i++){
 const birth={y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%23,mm:0};
 const r=analyzeStrengthUsefulEvidence({...opts,birth}),a=r.authority,b=a.review.methods.balance;
 assert.deepEqual(r.strength,b.strength);
 assert.deepEqual(r.branches.map(x=>x.assumedDirection),b.branches.map(x=>x.assumedDirection));
 assert.equal(r.usefulElement,null);
 for(const f of r.branches){
 const native=b.branches.find(x=>x.assumedDirection===f.assumedDirection);
 assert.equal(f.elements.length,5);
 for(const e of f.elements){
 const c=native.candidates.find(x=>x.element===e.element),m=a.fiveMethodReview.elements.find(x=>x.element===e.element);
 assert.equal(e.membership,c?'candidate':'outside-candidates');assert.deepEqual(e.balanceCandidate,c??null);
 assert.deepEqual(e.patternAssistants,m.patternAssistants);assert.deepEqual(e.patternAnchors,m.patternAnchors);
 assert.deepEqual(e.mediationPaths,m.mediationPaths);assert.deepEqual(e.remedyPaths,m.remedyPaths);assistantRefs+=e.patternAssistants.length;
 }
 assert.deepEqual(f.climateRefs.map(x=>x.candidateId),a.sourceReview.candidates.map(x=>x.id));
 for(const c of f.climateRefs){
 const n=a.sourceReview.candidates.find(x=>x.id===c.candidateId);
 assert.deepEqual(c.groups?.map(g=>g.members.map(m=>m.stem))??null,n.groups);
 if(n.groups===null)assert.deepEqual(c.ungrouped.members.map(m=>m.stem),n.stems);
 assert.equal(c.conditionResolved,false);
 for(const g of c.groups??[c.ungrouped]){
 const flags=g.members.map(m=>native.candidates.some(x=>x.element===m.element));
 assert.equal(g.coverage,!flags.length?'empty':flags.every(Boolean)?'all':flags.some(Boolean)?'mixed':'none');
 for(const m of g.members){
 const req=a.sourceReview.climate.requirementContext?.requirements.find(x=>x.stem===m.stem);
 assert.deepEqual(m.exactVisiblePositions,req?.exactVisible??[]);assert.equal(m.exactRootOutsideClash,req?.exactRootOutsideClash??null);
 assert.equal(m.actualSupply,null);
 }
 groups++;if(g.coverage==='mixed')mixed++;
 }
 }
 branches++;
 }
 }
 assert.ok(branches>0&&groups>0);
 console.log('V50_STRENGTH_USEFUL '+JSON.stringify({branches,groups,mixed,assistantRefs}));
});
test('missing hour and provisional chart cannot supply balance branches',()=>{
 const birth={y:1990,m:3,d:15,hh:null,mm:null};
 const r=analyzeStrengthUsefulEvidence({...opts,birth});
 assert.equal(r.status,'partial');assert.deepEqual(r.branches,[]);assert.equal(r.strength,null);
 const q=analyzeStrengthUsefulEvidence({...opts,birth:{...birth,hh:12,mm:0},birthBasis:'provisional-chart'});
 assert.equal(q.status,'restricted');assert.deepEqual(q.branches,[]);assert.equal(q.strength,null);
 assert.throws(()=>analyzeStrengthUsefulEvidence({...opts,birth,target:{}}));
});
