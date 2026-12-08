import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeCrossSchoolTimeline,CROSS_SCHOOL_TIMELINE_VERSION,MANGPAI_CONVENTION,BODY_USE_CONVENTION,FLOW_ORIENTATION_CONVENTION,MANGPAI_IMAGERY_CONVENTION,VIRTUAL_BRANCHES_CONVENTION,PALACE_STARS_CONVENTION} from 'saju-kit/service';
const opts={policy:CROSS_SCHOOL_TIMELINE_VERSION,birthBasis:'verified-chart',mangpaiConvention:MANGPAI_CONVENTION,bodyUseConvention:BODY_USE_CONVENTION,flowConvention:FLOW_ORIENTATION_CONVENTION,partition:'day-hour',imageryConvention:MANGPAI_IMAGERY_CONVENTION,virtualConvention:VIRTUAL_BRANCHES_CONVENTION,palaceConvention:PALACE_STARS_CONVENTION,transitLayers:['seun','wolun'],targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},{y:2026,m:8,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}]};
test('12 charts: common temporal edges, sources and sampled differences',()=>{
 let count=0;
 for(let i=0;i<12;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0},r=analyzeCrossSchoolTimeline({...opts,birth});
 for(const f of r.frames){
 const ns=new Set(f.nodes.map(n=>n.id)),es=new Set(f.edges.map(e=>e.id));
 assert.equal(es.size,f.edges.length);
 for(const e of f.edges){
 assert.ok(ns.has(e.from)&&ns.has(e.to));
 for(const x of e.required)assert.equal(x.pillarText,f.layers.find(l=>l.id===x.layer).pillar.text);
 for(const ref of e.refs){
 const q=r.modules[ref.module].frames[f.index],source=(q.newEdges??q.edges).find(x=>x.id===ref.sourceId);
 assert.equal(source.from,e.from);assert.equal(source.to,e.to);assert.equal(source.type,e.kind);
 }
 if(e.refs.length>1)count++;
 }
 for(const c of f.contacts)for(const ref of c.refs)assert.ok(r.modules[ref.module].frames[f.index].contacts.some(x=>x.id===ref.sourceId));
 }
 for(const x of r.transitions[0].changes){
 const a=new Set(r.frames[0][x.field].map(q=>q.id)),b=new Set(r.frames[1][x.field].map(q=>q.id));
 assert.deepEqual(x.removedIds,[...a].filter(id=>!b.has(id)));assert.deepEqual(x.addedIds,[...b].filter(id=>!a.has(id)));
 }
 }
 assert.ok(count>0);
});
test('provisional and before-birth scopes',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0};
 const r=analyzeCrossSchoolTimeline({...opts,birth,birthBasis:'provisional-chart'});assert.ok(r.frames.every(f=>!f.edges.length&&!f.rows.length));
 assert.throws(()=>analyzeCrossSchoolTimeline({...opts,birth,targets:[{y:1989,m:3,d:10,hh:12,mm:0,timeBasis:'UTC+09:00'}]}),{code:'temporal-before-birth'});
});
