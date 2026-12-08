import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {getSaju} from '../../src/core/calendar.js';
import {analyzePatternTransitConditions,selectPatternTransitEvidence,PATTERN_TRANSIT_CONDITIONS_VERSION} from 'saju-kit/service';
const targets=[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},{y:2027,m:8,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}];
const birth=i=>({y:1970+i%45,m:1+Math.floor(i/5)%12,d:10+(i*7)%18,hh:i%5===0?null:i%23,mm:i%5===0?null:i%60});
const opts={policy:PATTERN_TRANSIT_CONDITIONS_VERSION,birthBasis:'verified-chart',targets,transitLayers:['daeun','seun','wolun','ilun']};
const bytes=v=>Buffer.byteLength(JSON.stringify(v));
const median=xs=>{const a=[...xs].sort((x,y)=>x-y),i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2;};
const stats=xs=>({median:median(xs),p95:[...xs].sort((a,b)=>a-b)[Math.ceil(xs.length*.95)-1]});
const related=p=>p.supports.length||p.threats.length||p.anchorContext.length;
const witnessCount=cs=>cs.reduce((n,c)=>n+c.rules.reduce((m,r)=>m+r.witnesses.length,0),0);
const refs=xs=>xs.flatMap(x=>x.patternReviews.flatMap(p=>[...p.supports,...p.threats,...p.threats.flatMap(t=>t.rescues)]));
test('V49 quantitative audit: 120 charts and 240 frame projections',()=>{
 const births=Array.from({length:120},(_,i)=>birth(i));
 assert.equal(new Set(births.map(b=>JSON.stringify(b))).size,120);
 for(const b of births)assert.doesNotThrow(()=>getSaju(b));
 const m={build:[],fullSelect:[],focusSelect:[],sourceBytes:[],fullBytes:[],focusBytes:[],fullReduction:[],focusReduction:[]};
 const timed=(k,fn)=>{const start=performance.now(),v=fn();m[k].push(performance.now()-start);return v;};
 let frames=0,expectedWitnesses=0,selectedWitnesses=0,expectedChangeRefs=0,selectedChangeRefs=0,missingFrames=0,focusedFrames=0;
 selectPatternTransitEvidence(analyzePatternTransitConditions({...opts,birth:birth(1),gender:'남'}),{frameIndex:0});
 for(let i=0;i<120;i++){
 const r=timed('build',()=>analyzePatternTransitConditions({...opts,birth:births[i],gender:i%3?'남':undefined}));
 for(const [frameIndex,f] of r.frames.entries()){
 frames++;if(f.missingLayers.length)missingFrames++;
 const q=timed('fullSelect',()=>selectPatternTransitEvidence(r,{frameIndex}));
 assert.deepEqual(q.candidates,f.candidates.map(c=>{const {scenarios,...conditionAssessment}=c.conditionAssessment;return {...c,conditionAssessment};}));
 assert.deepEqual(q.changeReview,f.changeReview);
 assert.deepEqual(q.evidence,{natalActors:r.natalActors,arrivals:f.arrivals,exposure:f.exposure,rootContactEvidence:f.rootContactEvidence,rootContactEvidenceComplete:true});
 expectedWitnesses+=witnessCount(f.candidates);selectedWitnesses+=witnessCount(q.candidates);
 expectedChangeRefs+=refs(f.changeReview?.candidates??[]).length;selectedChangeRefs+=refs(q.changeReview?.candidates??[]).length;
 const rootIds=new Set(q.evidence.exposure.flatMap(e=>e.rootContacts.map(c=>c.contactId)));
 assert.deepEqual(new Set(q.evidence.rootContactEvidence.map(c=>c.id)),rootIds);
 assert.equal(q.evidence.rootContactEvidence.length,rootIds.size);
 const actors=new Set([...q.evidence.natalActors,...q.evidence.arrivals].map(a=>a.id));
 for(const c of q.candidates){
 const witnesses=c.rules.flatMap(r=>r.witnesses),ids=new Set(witnesses.map(w=>w.id));
 for(const w of witnesses){assert.ok(Object.values(w.roles).every(id=>actors.has(id)));if(w.threatWitnessId!==null)assert.ok(ids.has(w.threatWitnessId));}
 for(const x of q.changeReview?.candidates??[])for(const p of x.patternReviews.filter(p=>p.candidateId===c.candidateId))for(const v of [...p.supports,...p.threats,...p.threats.flatMap(t=>t.rescues)])assert.ok(ids.has(v.witnessId));
 }
 const sourceBytes=bytes({natalActors:r.natalActors,frame:f}),fullBytes=bytes(q);
 m.sourceBytes.push(sourceBytes);m.fullBytes.push(fullBytes);m.fullReduction.push(1-fullBytes/sourceBytes);
 if(f.candidates.length){
 const candidateId=f.candidates[0].candidateId,focus=timed('focusSelect',()=>selectPatternTransitEvidence(r,{frameIndex,candidateId}));
 assert.deepEqual(focus.candidates,q.candidates.filter(c=>c.candidateId===candidateId));
 assert.deepEqual(focus.changeReview?.candidates??[],(f.changeReview?.candidates??[]).filter(x=>x.patternReviews.some(p=>p.candidateId===candidateId&&related(p))).map(x=>({...x,patternReviews:x.patternReviews.filter(p=>p.candidateId===candidateId)})));
 const focusedRootIds=new Set(focus.evidence.exposure.flatMap(e=>e.rootContacts.map(c=>c.contactId)));
 assert.deepEqual(focus.evidence.rootContactEvidence,f.rootContactEvidence.filter(c=>focusedRootIds.has(c.id)));
 assert.equal(focus.evidence.rootContactEvidenceComplete,true);
 const size=bytes(focus);m.focusBytes.push(size);m.focusReduction.push(1-size/sourceBytes);focusedFrames++;
 }
 }
 }
 assert.equal(frames,240);assert.equal(expectedWitnesses,selectedWitnesses);assert.equal(expectedChangeRefs,selectedChangeRefs);
 assert.ok(expectedWitnesses>0&&expectedChangeRefs>0&&missingFrames>0&&focusedFrames>0);
 console.log('V49_QUANTITATIVE '+JSON.stringify({charts:120,frames,missingFrames,focusedFrames,expectedWitnesses,selectedWitnesses,witnessPreservation:selectedWitnesses/expectedWitnesses,expectedChangeRefs,selectedChangeRefs,changeRefPreservation:selectedChangeRefs/expectedChangeRefs,milliseconds:Object.fromEntries(['build','fullSelect','focusSelect'].map(k=>[k,stats(m[k])])),bytesMedian:Object.fromEntries(['sourceBytes','fullBytes','focusBytes'].map(k=>[k,median(m[k])])),medianFullReduction:median(m.fullReduction),medianFocusReduction:median(m.focusReduction)}));
});
test('selection contract, exact change focus, optional scenarios and copy isolation',()=>{
 const r=analyzePatternTransitConditions({...opts,birth:birth(1),gender:'남'}),f=r.frames[0];
 const all=selectPatternTransitEvidence(r,{frameIndex:0,includeScenarios:true});
 assert.deepEqual(all.candidates,f.candidates);
 for(const x of f.changeReview.candidates){
 const q=selectPatternTransitEvidence(r,{frameIndex:0,changeId:x.id});
 assert.deepEqual(q.candidates.map(c=>c.candidateId),f.candidates.filter(c=>x.patternReviews.some(p=>p.candidateId===c.candidateId&&related(p))).map(c=>c.candidateId));
 assert.equal(q.changeReview.candidates.length,1);assert.equal(q.changeReview.candidates[0].id,x.id);
 for(const c of f.candidates){
 const both=selectPatternTransitEvidence(r,{frameIndex:0,changeId:x.id,candidateId:c.candidateId});
 assert.deepEqual(both.candidates,q.candidates.filter(p=>p.candidateId===c.candidateId));
 }
 }
 assert.deepEqual(selectPatternTransitEvidence(r,{frameIndex:0,candidateId:'missing'}).candidates,[]);
 assert.deepEqual(selectPatternTransitEvidence(r,{frameIndex:0,changeId:'missing'}).changeReview.candidates,[]);
 const before=JSON.stringify(r);all.candidates.length=0;all.evidence.natalActors.length=0;assert.equal(JSON.stringify(r),before);
 for(const query of [{frameIndex:-1},{frameIndex:2},{frameIndex:0,unknown:1},{frameIndex:0,includeScenarios:'yes'},{frameIndex:0,candidateId:''}])assert.throws(()=>selectPatternTransitEvidence(r,query),{code:'pattern-transit-evidence-query'});
 const restricted=analyzePatternTransitConditions({...opts,birth:birth(1),birthBasis:'provisional-chart'});
 const q=selectPatternTransitEvidence(restricted,{frameIndex:0});assert.deepEqual(q.candidates,[]);assert.equal(q.changeReview,null);assert.deepEqual(q.evidence.natalActors,[]);
});

test('root contact sources preserve native observations and legacy missing-source disclosure',async()=>{
 const {analyzeDynamicContacts,DYNAMIC_CONTACT_VERSION,DYNAMIC_CONTACT_CONVENTION}=await import('saju-kit/service');
 let count=0,legacyChecked=false;
 for(let i=0;i<12;i++){
 const input={...opts,birth:birth(i),gender:'남'};
 const r=analyzePatternTransitConditions(input);
 const native=analyzeDynamicContacts({...input,policy:DYNAMIC_CONTACT_VERSION,convention:DYNAMIC_CONTACT_CONVENTION});
 for(const [frameIndex,f] of r.frames.entries()){
 const ids=new Set(f.exposure.flatMap(e=>e.rootContacts.map(c=>c.contactId)));
 assert.deepEqual(f.rootContactEvidence,native.frames[frameIndex].contacts.filter(c=>ids.has(c.id)));
 const byId=new Map(f.rootContactEvidence.map(c=>[c.id,c]));
 for(const e of f.exposure)for(const c of e.rootContacts){
 const source=byId.get(c.contactId);assert.ok(source);assert.equal(source.layer,'branch');assert.equal(source.type,c.kind);
 assert.deepEqual(source.requiredTransitLayers,c.requiredTransitLayers);assert.ok(c.positions.every(p=>source.slots.includes(p)));count++;
 }
 if(ids.size&&!legacyChecked){
 const old=structuredClone(r);delete old.frames[frameIndex].rootContactEvidence;
 const q=selectPatternTransitEvidence(old,{frameIndex});
 assert.equal(q.evidence.rootContactEvidenceComplete,false);assert.deepEqual(q.evidence.rootContactEvidence,[]);
 assert.ok(q.limitations.includes('root-contact-source-records-missing'));legacyChecked=true;
 }
 }
 }
 assert.ok(count>0&&legacyChecked);
});
