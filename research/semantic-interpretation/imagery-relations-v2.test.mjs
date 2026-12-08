import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeImageryRelationsV2,projectImageryRelationsV2,IMAGERY_RELATIONS_V2_VERSION,MANGPAI_IMAGERY_CONVENTION,analyzeImageryRelations,IMAGERY_RELATIONS_VERSION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
import {stemCombination,branchPairRelations} from '../../src/core/relations.js';
const opts={policy:IMAGERY_RELATIONS_V2_VERSION,convention:MANGPAI_IMAGERY_CONVENTION,birthBasis:'verified-chart'};
test('120 charts: V1 parity, contact and group closure',()=>{
 for(let i=0;i<120;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%12===0?null:i%23,mm:i%12===0?null:0};
 const r=analyzeImageryRelationsV2({...opts,birth});
 assert.deepEqual(r.base,analyzeImageryRelations({...opts,birth,policy:IMAGERY_RELATIONS_VERSION}));
 const o=new Map(r.occurrences.map(x=>[x.id,x]));
 assert.equal(o.size,r.occurrences.length);
 const entry=p=>r.base.imagery.entries.find(e=>e.id===r.base.imagery.slots.find(s=>s.position===p).pillarId).pillar;
 assert.deepEqual(r.dayConnections.map(c=>c.position),r.base.carrying.map(c=>c.position));
 for(const c of r.dayConnections){
 assert.equal(c.actualConnection,null);
 if(c.position==='day'){assert.equal(c.status,'day-self');assert.deepEqual(c.evidence,[]);continue;}
 const a=entry(c.position),d=entry('day');
 assert.equal(c.evidence.some(e=>e.kind==='stem-combine'),!!stemCombination(a.stem,d.stem));
 for(const b of branchPairRelations(a.branch,d.branch))assert.ok(c.evidence.some(e=>e.kind===b.type));
 for(const e of c.evidence){assert.ok(o.has(e.from));assert.ok(o.has(e.to));}
 }
 for(const [key,groups] of [['symbol',r.commonImagery.symbolicGroups],['functional',r.commonImagery.functionalGroups],['element',r.commonImagery.elementalGroups]]){
 const expected=[...new Set(r.occurrences.map(x=>x[key]).filter(k=>k!==null))].filter(k=>r.occurrences.filter(x=>x[key]===k).length>=2);
 assert.deepEqual(groups.map(g=>g.key).sort(),expected.sort());
 for(const g of groups)assert.deepEqual(g.occurrenceIds,r.occurrences.filter(x=>x[key]===g.key).map(x=>x.id));
 }
 assert.equal(o.get('visible:day').functional,null);assert.equal(r.commonImagery.independentEvidence,false);
 }
});
test('projection, selected scope and restricted inputs',()=>{
 const birth={y:2000,m:2,d:9,hh:12,mm:0};
 const c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 assert.deepEqual(projectImageryRelationsV2(c,opts),analyzeImageryRelationsV2({...opts,birth}));
 const s=analyzeImageryRelationsV2({...opts,birth,positions:['month']});assert.ok(s.dayConnections.every(x=>x.status==='day-out-of-scope'));
 const p=analyzeImageryRelationsV2({...opts,birth,birthBasis:'provisional-chart'});assert.deepEqual(p.occurrences,[]);assert.deepEqual(p.dayConnections,[]);
 assert.throws(()=>analyzeImageryRelationsV2({...opts,birth,policy:'bad'}));
});
