import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeIntegratedJudgment,selectIntegratedJudgmentEvidence,INTEGRATED_JUDGMENT_VERSION,analyzePatternFlowEvidence,PATTERN_FLOW_EVIDENCE_VERSION,FLOW_ORIENTATION_CONVENTION,analyzePatternBodyUseEvidence,PATTERN_BODY_USE_EVIDENCE_VERSION,BODY_USE_CONVENTION,analyzePatternMangpaiEvidence,PATTERN_MANGPAI_EVIDENCE_VERSION,MANGPAI_CONVENTION} from 'saju-kit/service';
const opts={policy:INTEGRATED_JUDGMENT_VERSION,birthBasis:'verified-chart',flowConvention:FLOW_ORIENTATION_CONVENTION,bodyUseConvention:BODY_USE_CONVENTION,mangpaiConvention:MANGPAI_CONVENTION,partition:'day-only',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},{y:2027,m:7,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun']};
const key=JSON.stringify;
test('12 charts: shared evidence closure, candidate filter and optional path expansion',()=>{
 let links=0,paths=0,fullBytes=0,packetBytes=0;
 for(let i=0;i<12;i++){
 const birth={y:1990+i%10,m:1+i,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeIntegratedJudgment({...opts,birth});
 assert.ok(Object.values(r.modules).every(m=>!Object.hasOwn(m,'pattern')));
 assert.equal(r.selectionAuthority,false);
 for(let frameIndex=0;frameIndex<2;frameIndex++){
 const p=selectIntegratedJudgmentEvidence(r,{frameIndex});
 const f=r.pattern.frames[frameIndex],sources=r.modules;
 assert.deepEqual(p.pattern.candidates.map(c=>c.candidateId),f.candidates.map(c=>c.candidateId));
 for(const c of p.candidates){
 const original=f.candidates.find(a=>a.candidateId===c.candidateId);
 const expected=original.rules.flatMap(q=>q.witnesses.filter(w=>w.scope==='arrival-assisted').map(w=>key([c.candidateId,q.ruleId,w.id])));
 assert.deepEqual(c.witnessLinks.map(l=>l.id),expected);
 for(const l of c.witnessLinks){
 const ff=sources.flow.frames[frameIndex].links.find(a=>a.id===l.id);
 assert.equal(l.flow.pathCount,ff.pathIds.length);assert.equal(l.flow.pathIds,null);
 assert.deepEqual(l.bodyUse,sources.bodyUse.frames[frameIndex].links.find(a=>a.id===l.id));
 assert.deepEqual(l.mangpai,sources.mangpai.frames[frameIndex].links.find(a=>a.id===l.id));
 assert.equal(l.independentEvidence,false);links++;paths+=ff.pathIds.length;
 }
 assert.deepEqual(c.conflict,sources.conflict.frames[frameIndex].candidates.find(a=>a.candidateId===c.candidateId));
 const selected=selectIntegratedJudgmentEvidence(r,{frameIndex,candidateId:c.candidateId,includeFlowPathIds:true});
 assert.equal(selected.candidates.length,1);
 for(const l of selected.candidates[0].witnessLinks)assert.deepEqual(l.flow.pathIds,sources.flow.frames[frameIndex].links.find(a=>a.id===l.id).pathIds);
 }
 assert.deepEqual(p.strengthUseful.branches,r.strengthUseful.branches);
 assert.deepEqual(p.climateSources,r.strengthUseful.authority.sourceReview.candidates);
 fullBytes+=Buffer.byteLength(JSON.stringify(r));packetBytes+=Buffer.byteLength(JSON.stringify(p));
 }
 }
 assert.ok(links>0&&paths>0);
 console.log('V50_INTEGRATED_JUDGMENT '+JSON.stringify({links,paths,fullBytes,packetBytes}));
});
test('shared projection is identical to standalone public wrappers',()=>{
 const input={...opts,birth:{y:1990,m:3,d:15,hh:12,mm:0},targets:opts.targets.slice(0,1)};
 const r=analyzeIntegratedJudgment(input);
 for(const [name,fn,policy,convention] of [['flow',analyzePatternFlowEvidence,PATTERN_FLOW_EVIDENCE_VERSION,FLOW_ORIENTATION_CONVENTION],['bodyUse',analyzePatternBodyUseEvidence,PATTERN_BODY_USE_EVIDENCE_VERSION,BODY_USE_CONVENTION],['mangpai',analyzePatternMangpaiEvidence,PATTERN_MANGPAI_EVIDENCE_VERSION,MANGPAI_CONVENTION]]){
 const {pattern,...rest}=fn({...input,policy,convention});
 assert.deepEqual(pattern,r.pattern);assert.deepEqual(rest,r.modules[name]);
 }
});
test('restricted chart, unknown query and missing candidate',()=>{
 const r=analyzeIntegratedJudgment({...opts,birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart'});
 assert.equal(r.status,'restricted');
 const p=selectIntegratedJudgmentEvidence(r,{frameIndex:0});
 assert.equal(p.status,'restricted');assert.deepEqual(p.candidates,[]);
 assert.throws(()=>selectIntegratedJudgmentEvidence(r,{frameIndex:10}));
 assert.throws(()=>selectIntegratedJudgmentEvidence(r,{frameIndex:0,unknown:true}));
 assert.deepEqual(selectIntegratedJudgmentEvidence(r,{frameIndex:0,candidateId:'missing'}).candidates,[]);
});
