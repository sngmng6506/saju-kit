import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeImageryRelations,projectImageryRelations,IMAGERY_RELATIONS_VERSION,MANGPAI_IMAGERY_CONVENTION,listPillarImagery,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
const opts={policy:IMAGERY_RELATIONS_VERSION,convention:MANGPAI_IMAGERY_CONVENTION,birthBasis:'verified-chart'};
test('native carrying catalog and observed relation closure',()=>{
 const expected='갑오 을사 병진 병술 정축 정미 무신 기유 경자 신해 임인 계묘'.split(' ').sort();
 assert.deepEqual(listPillarImagery().entries.filter(e=>e.surface.composition==='stem-generates-seat').map(e=>e.pillar.text).sort(),expected);
 const lu={갑:'인',을:'묘',병:'사',정:'오',무:'사',기:'오',경:'신',신:'유',임:'해',계:'자'},half={정:'미',계:'축'};
 for(let i=0;i<120;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%12===0?null:i%23,mm:i%12===0?null:0};
 const r=analyzeImageryRelations({...opts,birth}),slots=r.imagery.slots.filter(s=>s.available);
 const entry=s=>r.imagery.entries.find(e=>e.id===s.pillarId);
 assert.deepEqual(r.carrying.map(c=>c.position),slots.filter(s=>expected.includes(entry(s).pillar.text)).map(s=>s.position));
 for(const c of r.carrying){assert.equal(c.actualCarrying,null);assert.equal(c.dayConnection,'not-evaluated');}
 const pairs=slots.flatMap(s=>slots.flatMap(t=>{const a=entry(s).pillar.stem,b=entry(t).pillar.branch;return lu[a]===b||half[a]===b?[[s.position,t.position,lu[a]===b?'full-lu':'half-lu']]:[];}));
 assert.deepEqual(r.substitution.map(s=>[s.stemPosition,s.branchPosition,s.kind]),pairs);
 assert.equal(r.actualOutcome,null);
 }
});
test('projection, selection and provisional restrictions',()=>{
 const birth={y:2000,m:2,d:9,hh:12,mm:0};
 const c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 assert.deepEqual(projectImageryRelations(c,opts),analyzeImageryRelations({...opts,birth}));
 const q=analyzeImageryRelations({...opts,birth,birthBasis:'provisional-chart'});assert.deepEqual(q.carrying,[]);assert.deepEqual(q.substitution,[]);
 const s=analyzeImageryRelations({...opts,birth,positions:['month']});assert.ok(s.substitution.every(x=>x.ownPillar));
 assert.throws(()=>analyzeImageryRelations({...opts,birth,convention:'bad'}));
});
