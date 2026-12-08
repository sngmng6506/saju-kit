import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeCrossSchoolSynthesis,selectCrossSchoolEvidence,CROSS_SCHOOL_SYNTHESIS_VERSION,MANGPAI_CONVENTION,BODY_USE_CONVENTION,FLOW_ORIENTATION_CONVENTION,MANGPAI_IMAGERY_CONVENTION,VIRTUAL_BRANCHES_CONVENTION,PALACE_STARS_CONVENTION} from 'saju-kit/service';
const opts={policy:CROSS_SCHOOL_SYNTHESIS_VERSION,birthBasis:'verified-chart',mangpaiConvention:MANGPAI_CONVENTION,bodyUseConvention:BODY_USE_CONVENTION,flowConvention:FLOW_ORIENTATION_CONVENTION,partition:'day-hour',imageryConvention:MANGPAI_IMAGERY_CONVENTION,virtualConvention:VIRTUAL_BRANCHES_CONVENTION,palaceConvention:PALACE_STARS_CONVENTION};
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
const median=xs=>{const s=[...xs].sort((a,b)=>a-b),i=Math.floor(s.length/2);return s.length%2?s[i]:(s[i-1]+s[i])/2;};
const percentile=(xs,p)=>[...xs].sort((a,b)=>a-b)[Math.ceil(xs.length*p)-1];
const ms=xs=>({median:median(xs),p95:percentile(xs,.95),max:Math.max(...xs)});
// Unknown-hour fixtures avoid the solar-term boundary window. Known
// hours exclude 23:00, which the calendar deliberately does not support.
const birth=i=>({y:1970+i%45,m:1+Math.floor(i/5)%12,d:i%5===0?10+(i*7)%18:1+(i*7)%27,hh:i%5===0?null:i%23,mm:i%5===0?null:i%60});
const targets=[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},{y:2027,m:8,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}];
test('quantitative fixture calendar preflight and explicit boundary rejection',()=>{
 const births=Array.from({length:120},(_,i)=>birth(i));
 assert.equal(new Set(births.map(b=>JSON.stringify(b))).size,120);
 assert.equal(births.filter(b=>b.hh===null).length,24);
 for(const b of births)assert.doesNotThrow(()=>getSaju(b));
 // Locate a real solar-term date using the existing calendar contract,
 // rather than assuming the same day of month in every year.
 const boundary=Array.from({length:9},(_,i)=>({y:2000,m:2,d:i+1,hh:null,mm:null})).find(b=>{
 try{getSaju(b);return false;}catch(e){if(e.code==='time-required')return true;throw e;}
 });
 assert.ok(boundary);
 assert.throws(()=>analyzeCrossSchoolSynthesis({...opts,birth:boundary}),{code:'time-required'});
 assert.throws(()=>analyzeCrossSchoolSynthesis({...opts,birth:{y:2000,m:2,d:15,hh:23,mm:0}}),{code:'day-boundary'});
});
test('V48 quantitative audit: 120 natal charts and 24 two-frame timelines',()=>{
 const measures={natalBuild:[],timelineBuild:[],fullSelect:[],focusedSelect:[],temporalSelect:[],fullBytes:[],focusedBytes:[],temporalBytes:[],focusedReduction:[],temporalReduction:[]};
 let expectedRecords=0,resolvedRecords=0,rawEdgeRefs=0,uniqueEdges=0,temporalRawRefs=0,temporalUnique=0,natalCharts=0,temporalFrames=0;
 const timed=(field,fn)=>{const start=performance.now(),v=fn();measures[field].push(performance.now()-start);return v;};
 // Warm-up excluded from reported timing.
 selectCrossSchoolEvidence(analyzeCrossSchoolSynthesis({...opts,birth:birth(1)}),{actorId:'visible:day'});
 for(let i=0;i<120;i++){
 const temporal=i<24;
 const r=timed(temporal?'timelineBuild':'natalBuild',()=>analyzeCrossSchoolSynthesis({...opts,birth:birth(i),...(temporal?{targets,transitLayers:i%2?['daeun','seun','wolun','ilun']:['seun','wolun'],gender:i%3?'남':null}:{})}));
 natalCharts++;
 const rows=[...r.natal.action.rows,...r.natal.symbolic.rows];
 const full=timed('fullSelect',()=>selectCrossSchoolEvidence(r)),focus=timed('focusedSelect',()=>selectCrossSchoolEvidence(r,{actorId:'visible:day',includeContext:true}));
 assert.deepEqual(full.records.map(x=>x.row),rows);
 assert.ok(full.records.every(x=>x.source!==undefined&&x.source!==null));
 expectedRecords+=rows.length;resolvedRecords+=full.records.length;
 const expected=rows.filter(x=>x.actorIds.includes('visible:day')||x.contextActorIds.includes('visible:day'));
 assert.deepEqual(focus.records.map(x=>x.row),expected);
 const nbytes=bytes(r.natal),fbytes=bytes(focus);
 measures.fullBytes.push(bytes(full));measures.focusedBytes.push(fbytes);measures.focusedReduction.push(1-fbytes/nbytes);
 for(const e of r.natal.action.edges){rawEdgeRefs+=e.refs.length;uniqueEdges++;}
 if(!temporal)continue;
 for(const f of r.timeline.frames){
 temporalFrames++;
 const q=timed('temporalSelect',()=>selectCrossSchoolEvidence(r,{frameIndex:f.index}));
 assert.deepEqual(q.records.map(x=>x.row),f.rows);assert.ok(q.records.every(x=>x.source.id===x.row.sourceId));
 expectedRecords+=f.rows.length;resolvedRecords+=q.records.length;
 const raw=Object.values(r.timeline.modules).map(m=>m.frames[f.index]);
 const qbytes=bytes(q);measures.temporalBytes.push(qbytes);measures.temporalReduction.push(1-qbytes/bytes({frame:f,modules:raw}));
 for(const e of [...f.edges,...f.contacts]){temporalRawRefs+=e.refs.length;temporalUnique++;}
 }
 }
 assert.equal(expectedRecords,resolvedRecords);assert.ok(expectedRecords>0);assert.ok(rawEdgeRefs>=uniqueEdges&&temporalRawRefs>=temporalUnique);
 const report={natalCharts,temporalFrames,expectedRecords,resolvedRecords,recordPreservation:resolvedRecords/expectedRecords,
 natalEdgeReferences:rawEdgeRefs,natalUniqueEdges:uniqueEdges,natalReferenceDeduplication:1-uniqueEdges/rawEdgeRefs,
 temporalReferences:temporalRawRefs,temporalUniqueRelations:temporalUnique,temporalReferenceDeduplication:1-temporalUnique/temporalRawRefs,
 milliseconds:Object.fromEntries(['natalBuild','timelineBuild','fullSelect','focusedSelect','temporalSelect'].map(k=>[k,ms(measures[k])])),
 bytesMedian:Object.fromEntries(['fullBytes','focusedBytes','temporalBytes'].map(k=>[k,median(measures[k])])),
 medianFocusedReduction:median(measures.focusedReduction),medianTemporalReduction:median(measures.temporalReduction)};
 console.log('V48_QUANTITATIVE '+JSON.stringify(report));
});
