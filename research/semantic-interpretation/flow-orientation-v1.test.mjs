import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeFlowOrientation,FLOW_ORIENTATION_VERSION,FLOW_ORIENTATION_CONVENTION} from 'saju-kit/service';
import {getSaju} from '../../src/core/calendar.js';
import {observeWholeChartFlowEvidence} from '../../src/features/service/whole-chart-flow-evidence-v1.js';
const opts={policy:FLOW_ORIENTATION_VERSION,convention:FLOW_ORIENTATION_CONVENTION,birthBasis:'verified-chart'};
test('120 charts: native path preservation and exact family partition',()=>{
 let count=0;
 for(let i=0;i<120;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeFlowOrientation({...opts,birth}),b=observeWholeChartFlowEvidence({saju:getSaju(birth),birthBasis:opts.birthBasis});
 assert.deepEqual(r.base,b);
 assert.deepEqual(r.paths.map(p=>p.id),b.flow.chains.map(c=>c.id));
 assert.deepEqual(r.families.flatMap(f=>f.pathIds).sort(),r.paths.map(p=>p.id).sort());
 for(const p of r.paths){
 const e=b.chainEvidence.find(e=>e.chainId===p.id);
 assert.equal(p.literalPathObserved,e.literalPathObserved);assert.equal(p.screenMet,e.screenMet);
 assert.equal(p.completeElementCoverage,new Set(p.elements).size===5);
 const indices=p.positions.map(x=>['year','month','day','hour'].indexOf(x)),ascending=indices.every((x,i)=>!i||x>=indices[i-1]),descending=indices.every((x,i)=>!i||x<=indices[i-1]);
 assert.equal(p.orientation,ascending&&descending?'within-pillar':ascending?'year-to-hour':descending?'hour-to-year':'mixed');
 assert.equal(p.effective,null);count++;
 }
 }
 assert.ok(count>0);
});
test('restricted and partial scope',()=>{
 const birth={y:1990,m:3,d:10,hh:null,mm:null},r=analyzeFlowOrientation({...opts,birth});
 assert.equal(r.status,'partial');assert.ok(r.elementCoverage.every(e=>e.presence!=='not-observed'));
 const q=analyzeFlowOrientation({...opts,birth,birthBasis:'provisional-chart'});assert.deepEqual(q.paths,[]);assert.deepEqual(q.elementCoverage,[]);
 assert.throws(()=>analyzeFlowOrientation({...opts,birth,policy:'bad'}));
});
