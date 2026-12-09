import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTransitActionConditions,TRANSIT_ACTION_CONDITIONS_VERSION} from 'saju-kit/service';
import {getHiddenStems} from '../../src/core/hidden-stems.js';
import {getSaju} from '../../src/core/calendar.js';
import {elementRelation} from '../../src/core/elements.js';
const opts={policy:TRANSIT_ACTION_CONDITIONS_VERSION,birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun']};
const subset=(a,b)=>a.every(x=>b.includes(x));
const key=JSON.stringify;
test('36 charts: exact hidden-root membership, exhaustive subset exposure and direction',()=>{
 let actors=0,roots=0,scenarios=0,edges=0,nonmonotone=0;
 for(let i=0;i<36;i++){
 const birth={y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeTransitActionConditions({...opts,birth}),f=r.frames[0],d=r.dynamic.frames[0],p=getSaju(birth).pillars;
 const available=d.layers.filter(l=>l.pillar);
 const natal=Object.entries(p).filter(([,v])=>v).map(([id,pillar])=>({id,pillar}));
 assert.equal(f.scenarios.length,2**available.length);
 const contacts=[...r.dynamic.natal.map(c=>({type:c.type,slots:c.positions,requiredTransitLayers:[]})),...d.contacts];
 for(const a of f.actors){
 const rr=f.rootReviews.find(x=>x.actorId===a.id);
 for(const s of f.scenarios){
 const row=s.rows.find(x=>x.actorId===a.id);
 if(!subset(a.requiredTransitLayers,s.activeLayers)){assert.equal(row,undefined);continue;}
 const slots=[...natal,...available.filter(l=>s.activeLayers.includes(l.id))];
 const expected=slots.flatMap(l=>getHiddenStems(l.pillar.branch).filter(h=>h.element===a.element).map(h=>({id:key([a.id,l.id,h.stem]),role:h.role,clashed:contacts.some(c=>c.type==='branch.clash'&&c.slots.includes(l.id)&&subset(c.requiredTransitLayers,s.activeLayers))})));
 assert.deepEqual(row.rootIds,expected.map(x=>x.id));
 assert.deepEqual(row.unclashedSubstantialRootIds,expected.filter(x=>x.role!=='residual'&&!x.clashed).map(x=>x.id));
 assert.deepEqual(row.clashExposedSubstantialRootIds,expected.filter(x=>x.role!=='residual'&&x.clashed).map(x=>x.id));
 assert.equal(row.unclashedRootObserved,expected.some(x=>x.role!=='residual'&&!x.clashed)?true:r.completeHour&&!d.missingLayers.length?false:null);
 }
 const sets=f.scenarios.filter(s=>s.rows.some(x=>x.actorId===a.id&&x.unclashedRootObserved===true)).map(s=>[...s.activeLayers].sort());
 const minimal=sets.filter(s=>!sets.some(t=>t.length<s.length&&subset(t,s)));
 assert.deepEqual(rr.minimalObservedLayerSets.map(key).sort(),minimal.map(key).sort());
 if(f.scenarios.some(s=>s.rows.some(x=>x.actorId===a.id&&x.unclashedRootObserved===true)&&rr.current.unclashedRootObserved===false))nonmonotone++;
 roots+=rr.roots.length;actors++;
 }
 const expected=f.actors.flatMap(a=>f.actors.filter(b=>a.id!==b.id&&!(a.scope==='natal'&&b.scope==='natal')&&elementRelation(a.element,b.element).direction==='left-to-right').map(b=>key([a.id,b.id,elementRelation(a.element,b.element).type])));
 assert.deepEqual(f.edges.map(x=>x.id),expected);
 assert.ok(f.edges.every(e=>e.actualEffect===null&&e.reviewConditions.some(c=>c.id==='transit-locality-and-effective-capacity'&&c.state==='unresolved')));
 scenarios+=f.scenarios.length;edges+=f.edges.length;
 }
 assert.ok(actors>0&&roots>0&&edges>0&&nonmonotone>0);
 console.log('V51_TRANSIT_ACTION '+JSON.stringify({actors,roots,scenarios,edges,nonmonotone}));
});
test('restricted and unavailable layer scopes',()=>{
 const birth={y:1990,m:3,d:15,hh:null,mm:null};
 const r=analyzeTransitActionConditions({...opts,birth,transitLayers:['daeun','seun']});
 assert.equal(r.status,'partial');assert.ok(r.frames[0].rootReviews.every(x=>x.current.unclashedRootObserved!==false));
 const q=analyzeTransitActionConditions({...opts,birth,birthBasis:'provisional-chart'});
 assert.equal(q.status,'restricted');assert.equal(q.natal.force,null);assert.deepEqual(q.frames[0].actors,[]);
});
