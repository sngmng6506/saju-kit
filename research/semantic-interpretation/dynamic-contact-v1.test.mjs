import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeDynamicContacts,DYNAMIC_CONTACT_VERSION,DYNAMIC_CONTACT_CONVENTION} from 'saju-kit/service';
const opts={policy:DYNAMIC_CONTACT_VERSION,convention:DYNAMIC_CONTACT_CONVENTION,birthBasis:'verified-chart',transitLayers:['seun','wolun'],targets:Array.from({length:12},(_,i)=>({y:2020+i,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}))};
test('60 charts x 12 targets: exact endpoint and layer join',()=>{
 let hits=0;const kinds=new Set();
 for(let i=0;i<60;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0},r=analyzeDynamicContacts({...opts,birth});
 assert.equal(r.frames.length,12);assert.equal(r.transitions.length,11);
 for(const f of r.frames){
 let expected=0;
 for(const n of r.natal)for(const c of f.contacts){
 const shared=n.positions.filter(p=>c.slots.includes(p));
 const link=f.links.find(l=>l.natalContactId===n.id&&l.transitContactId===c.id);
 if(n.layer!==c.layer||!shared.length){assert.equal(link,undefined);continue;}
 expected++;assert.ok(link);assert.deepEqual(link.sharedPositions,shared);assert.equal(link.actualActivation,null);kinds.add(link.kind);
 }
 assert.equal(f.links.length,expected);hits+=expected;
 assert.ok(f.contacts.every(c=>c.requiredTransitLayers.every(l=>opts.transitLayers.includes(l))));
 }
 }
 assert.ok(hits>0);assert.ok(kinds.has('clash-on-combination'));assert.ok(kinds.has('combination-on-clash'));
});
test('restricted and unavailable layers',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0};
 const r=analyzeDynamicContacts({...opts,birth,birthBasis:'provisional-chart'});
 assert.equal(r.status,'restricted');assert.deepEqual(r.natal,[]);assert.ok(r.frames.every(f=>!f.contacts.length&&!f.links.length));
 const q=analyzeDynamicContacts({...opts,birth,transitLayers:['daeun','seun']});assert.ok(q.frames.every(f=>f.missingLayers.includes('daeun')));
 assert.throws(()=>analyzeDynamicContacts({...opts,birth,targets:[opts.targets[1],opts.targets[0]]}));
});

test('selected layers agree with native groups and do not lose duplicate witnesses',async()=>{
 const {getSaju}=await import('../../src/core/calendar.js');
 const {observeTransitLayers}=await import('../../src/features/transit/evidence.js');
 let groups=0,duplicates=0;
 for(let i=0;i<60;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const all=analyzeDynamicContacts({...opts,birth,transitLayers:['seun','wolun','ilun']});
 const result=analyzeDynamicContacts({...opts,birth,transitLayers:['seun','wolun']});
 for(let j=0;j<result.frames.length;j++){
 const frame=result.frames[j];
 const expected=observeTransitLayers(getSaju(birth),frame.layers.filter(l=>l.pillar).map(l=>({id:l.id,pillar:l.pillar})),{crossLayerRepetitionOnly:true}).groups.combined.filter(g=>g.newMembership);
 assert.deepEqual(frame.groups.map(({actualTransformation,...g})=>g),expected);
 groups+=expected.length;
 for(const g of expected)if(all.frames[j].groups.some(a=>a.type===g.type&&JSON.stringify(a.members)===JSON.stringify(g.members)&&a.occurrences.some(o=>o.id==='ilun')))duplicates++;
 }
 }
 assert.ok(groups>0);assert.ok(duplicates>0);
});
