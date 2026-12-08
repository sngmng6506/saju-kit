import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeDynamicJoint,analyzeDynamicContacts,DYNAMIC_JOINT_VERSION,DYNAMIC_CONTACT_VERSION,DYNAMIC_CONTACT_CONVENTION} from 'saju-kit/service';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeBranchGroupsV2} from '../../src/core/extended-relations.js';
const opts={policy:DYNAMIC_JOINT_VERSION,convention:DYNAMIC_CONTACT_CONVENTION,birthBasis:'verified-chart',transitLayers:['daeun','seun','wolun','ilun'],targets:Array.from({length:12},(_,i)=>({y:2020+i,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}))};
const key=JSON.stringify,subset=(a,b)=>a.every(x=>b.includes(x));
test('60 charts x 12 samples: independent subset oracle for all dependencies',()=>{
 let count=0,joint=0,alternatives=0;
 for(let i=0;i<60;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0},r=analyzeDynamicJoint({...opts,birth,gender:'남'}),p=getSaju(birth).pillars;
 for(let n=0;n<r.frames.length;n++){
 const f=r.frames[n],b=r.base.frames[n],natal=Object.values(p).filter(Boolean).map(q=>q.branch);
 assert.equal(f.scenarios.length,2**f.availableLayers.length);
 for(const s of f.scenarios){
 const branches=[...natal,...b.layers.filter(l=>s.activeLayers.includes(l.id)).map(l=>l.pillar.branch)];
 assert.deepEqual(s.groupIds.sort(),analyzeBranchGroupsV2(branches).map(g=>key([g.type,g.members])).sort());
 const activeLinks=b.links.filter(l=>subset(l.requiredTransitLayers,s.activeLayers));
 const activeFamilies=f.contactFamilies.filter(g=>g.linkIds.some(id=>activeLinks.some(l=>l.id===id))).map(g=>g.id);
 assert.deepEqual(s.contactFamilyIds.sort(),activeFamilies.sort());
 assert.deepEqual(s.jointEndpointContactIds.sort(),f.jointEndpointContacts.filter(j=>subset(j.familyIds,activeFamilies)).map(j=>j.id).sort());
 }
 for(const [field,rows] of [['groupIds',f.groups],['contactFamilyIds',f.contactFamilies],['jointEndpointContactIds',f.jointEndpointContacts]])for(const g of rows){
 const yes=f.scenarios.filter(s=>s[field].includes(g.id)).map(s=>s.activeLayers);
 const minimal=yes.filter(a=>!yes.some(b=>b.length<a.length&&subset(b,a)));
 assert.deepEqual(g.minimalLayerSets.map(s=>key([...s].sort())).sort(),minimal.map(s=>key([...s].sort())).sort());
 assert.deepEqual([...g.necessaryLayers].sort(),f.availableLayers.filter(l=>minimal.every(s=>s.includes(l))).sort());
 assert.equal(g.actualEffect,null);count++;if(g.jointOnly)joint++;if(g.minimalLayerSets.length>1)alternatives++;
 }
 }
 }
 assert.ok(count>0&&joint>0&&alternatives>0);
});
test('V46-1 preservation, selected layers, restriction',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0},input={...opts,birth,transitLayers:['seun']};
 const r=analyzeDynamicJoint(input);
 assert.deepEqual(r.base,analyzeDynamicContacts({...input,policy:DYNAMIC_CONTACT_VERSION}));
 assert.ok(r.frames.every(f=>f.scenarios.length===2&&f.availableLayers.length===1));
 const q=analyzeDynamicJoint({...input,birthBasis:'provisional-chart'});
 assert.equal(q.status,'restricted');assert.ok(q.frames.every(f=>!f.groups.length&&!f.scenarios.length));
 assert.throws(()=>analyzeDynamicJoint({...input,policy:'bad'}));
});
