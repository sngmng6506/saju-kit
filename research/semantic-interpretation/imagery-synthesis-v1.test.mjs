import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeImagerySynthesis,projectImagerySynthesis,selectImageryEvidence,IMAGERY_SYNTHESIS_VERSION,MANGPAI_IMAGERY_CONVENTION,PALACE_STARS_CONVENTION,analyzeImageryComposition,IMAGERY_COMPOSITION_VERSION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION,analyzePalaceStars,PALACE_STARS_VERSION} from 'saju-kit/service';
const opts={policy:IMAGERY_SYNTHESIS_VERSION,convention:MANGPAI_IMAGERY_CONVENTION,birthBasis:'verified-chart',palaceConvention:PALACE_STARS_CONVENTION};
function closure(p){
 const ids=new Set(p.occurrences.map(o=>o.id)),ks=new Set(p.knowledge.map(k=>k.id)),cs=new Set(p.compositions.map(c=>c.id));
 for(const o of p.occurrences){assert.ok(ks.has(o.symbol));if(o.functional)assert.ok(ks.has(o.functional));if(o.palace)assert.ok(p.palaces.some(d=>d.id===o.palace.id));}
 for(const s of p.slots){if(!s.available)continue;assert.ok(p.pillars.some(x=>x.id===s.pillarId));for(const id of [s.stemActorId,s.branchOccurrenceId,...s.hiddenActorIds])assert.ok(ids.has(id));}
 for(const c of [...p.compositions,...p.commonGroups])assert.ok(c.occurrenceIds.every(id=>ids.has(id)));
 for(const c of p.compositions)assert.ok(c.overlappingClashIds.every(id=>cs.has(id)));
 for(const c of p.dayConnections)for(const e of c.evidence){assert.ok(ids.has(e.from));assert.ok(ids.has(e.to));}
 for(const k of p.knowledge)for(const f of k.facets)assert.ok(p.sources.some(s=>s.id===f.sourceId));
 for(const n of p.nayinImages)assert.ok(p.sources.some(s=>s.id===n.sourceId));
}
test('120 charts: compact evidence and focused closure',()=>{
 let fullBytes=0,flatBytes=0,focusBytes=0,count=0;
 for(let i=0;i<120;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%12===0?null:i%23,mm:i%12===0?null:0};
 const r=analyzeImagerySynthesis({...opts,birth}),base=analyzeImageryComposition({...opts,birth,policy:IMAGERY_COMPOSITION_VERSION});
 assert.deepEqual(r.compositions,base.compositions);assert.deepEqual(r.carrying,base.base.base.carrying);assert.deepEqual(r.dayConnections,base.base.dayConnections);
 const palace=analyzePalaceStars({birth,birthBasis:opts.birthBasis,policy:PALACE_STARS_VERSION,convention:PALACE_STARS_CONVENTION});
 for(const o of r.occurrences.filter(x=>x.layer!=='branch')){const d=palace.palaces.find(d=>d.occupants.some(a=>a.id===o.id)),a=d.occupants.find(a=>a.id===o.id);assert.equal(o.palace.schoolTenGod,a.schoolTenGod);assert.equal(o.canonicalTenGod,a.canonicalTenGod);}
 closure(r);fullBytes+=Buffer.byteLength(JSON.stringify(base));flatBytes+=Buffer.byteLength(JSON.stringify(r));
 for(const o of r.occurrences){const f=selectImageryEvidence(r,{policy:opts.policy,occurrenceId:o.id});closure(f);assert.deepEqual(f.focus,o);assert.ok(f.compositions.every(c=>r.compositions.some(x=>x.id===c.id)));focusBytes+=Buffer.byteLength(JSON.stringify(f));count++;}
 }
 console.log('V44_SYNTHESIS '+JSON.stringify({charts:120,focusPackets:count,fullBytes,flatBytes,meanFocusBytes:focusBytes/count}));
});
test('projection, opt-in palace, restricted and selection',()=>{
 const birth={y:2000,m:2,d:9,hh:12,mm:0};
 const c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 assert.deepEqual(projectImagerySynthesis(c,opts),analyzeImagerySynthesis({...opts,birth}));
 const s=analyzeImagerySynthesis({...opts,birth,positions:['month'],palaceConvention:undefined});closure(s);assert.deepEqual(s.palaces,[]);assert.ok(s.occurrences.every(o=>o.palace===null));assert.equal(selectImageryEvidence(s,{policy:opts.policy,occurrenceId:'visible:day'}),null);
 const p=analyzeImagerySynthesis({...opts,birth,birthBasis:'provisional-chart'});assert.deepEqual(p.occurrences,[]);assert.deepEqual(p.palaces,[]);assert.deepEqual(p.compositions,[]);
 assert.throws(()=>analyzeImagerySynthesis({...opts,birth,palaceConvention:'bad'}));
});
