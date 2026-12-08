import test from 'node:test';
import assert from 'node:assert/strict';
import {pillarFromIndex} from '../../src/core/ganji.js';
import {observeDynamicPillarPair} from '../../src/features/service/dynamic-pillar-pairs-v1.js';
import {analyzeDynamicPillarPairs,analyzeDynamicJoint,DYNAMIC_PILLAR_PAIRS_VERSION,DYNAMIC_JOINT_VERSION,DYNAMIC_CONTACT_CONVENTION} from 'saju-kit/service';
test('all 3600 ordered pillar pairs against independent index rules',()=>{
 const counts={};
 for(let i=0;i<60;i++)for(let j=0;j<60;j++){
 const a=pillarFromIndex(i),b=pillarFromIndex(j),r=observeDynamicPillarPair(a,b);
 const delta=(Math.floor(j%10/2)-Math.floor(i%10/2)+5)%5;
 const clash=(j-i+60)%12===6,combine=(j-i+60)%10===5,six=(i+j)%12===1;
 const expected=[...(i===j?['full-repeat']:[]),...(i!==j&&i%10===j%10?['stem-repeat-only']:[]),...(i!==j&&i%12===j%12?['branch-repeat-only']:[]),...(clash&&[2,3].includes(delta)?['stem-control-branch-clash']:[]),...(clash&&combine?['stem-combine-branch-clash']:[]),...(six&&combine?['stem-combine-branch-combine']:[]),...(clash&&i%10===j%10?['same-stem-branch-clash']:[])];
 assert.deepEqual(r.signals,expected);assert.equal(r.actualEffect,null);
 if(delta===2||delta===3)assert.equal(r.stemRelation.direction,delta===2?'left-to-right':'right-to-left');
 for(const s of r.signals)counts[s]=(counts[s]??0)+1;
 }
 assert.equal(counts['full-repeat'],60);
 // Valid sexagenary parity makes heavenly combination + earthly clash impossible.
 assert.equal(counts['stem-combine-branch-clash'],undefined);
});
const opts={policy:DYNAMIC_PILLAR_PAIRS_VERSION,convention:DYNAMIC_CONTACT_CONVENTION,birthBasis:'verified-chart',gender:'남',transitLayers:['daeun','seun','wolun','ilun'],targets:Array.from({length:12},(_,i)=>({y:2020+i,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}))};
test('60 charts and 12 frames: exact pair scope and evidence links',()=>{
 let total=0;
 for(let i=0;i<60;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeDynamicPillarPairs({...opts,birth});
 assert.ok(r.natalPairs.every(p=>p.scope==='natal-natal'&&!p.requiredTransitLayers.length));
 for(let j=0;j<r.frames.length;j++){
 const f=r.frames[j],b=r.base.base.frames[j];assert.equal(new Set(f.pairs.map(p=>p.id)).size,f.pairs.length);
 for(const p of f.pairs){
 assert.notEqual(p.scope,'natal-natal');assert.deepEqual(p.requiredTransitLayers,[p.left,p.right].filter(s=>s.scope==='transit').map(s=>s.id));
 assert.ok(p.contactIds.every(id=>b.contacts.some(c=>c.id===id)));assert.ok(p.natalLinkIds.every(id=>b.links.some(l=>l.id===id)));total++;
 }
 }
 }
 assert.ok(total>0);
});
test('previous contract and restricted scope',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0};
 const r=analyzeDynamicPillarPairs({...opts,birth});assert.deepEqual(r.base,analyzeDynamicJoint({...opts,birth,policy:DYNAMIC_JOINT_VERSION}));
 const q=analyzeDynamicPillarPairs({...opts,birth,birthBasis:'provisional-chart'});assert.deepEqual(q.natalPairs,[]);assert.ok(q.frames.every(f=>!f.pairs.length));
});
