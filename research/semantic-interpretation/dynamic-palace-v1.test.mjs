import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeDynamicPalace,analyzeDynamicPillarPairs,DYNAMIC_PALACE_VERSION,DYNAMIC_PILLAR_PAIRS_VERSION,DYNAMIC_CONTACT_CONVENTION,PALACE_STARS_CONVENTION} from 'saju-kit/service';
const opts={policy:DYNAMIC_PALACE_VERSION,convention:DYNAMIC_CONTACT_CONVENTION,palaceConvention:PALACE_STARS_CONVENTION,birthBasis:'verified-chart',transitLayers:['seun','wolun'],targets:Array.from({length:12},(_,i)=>({y:2020+i,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}))};
test('60 charts x 12 frames: exact actor, palace and source closure',()=>{
 let direct=0,hidden=0,linked=0;
 for(let i=0;i<60;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeDynamicPalace({...opts,birth,kinshipConvention:i%2?'classical-male-chart':'classical-female-chart'});
 const actors=r.palace.palaces.flatMap(p=>p.occupants.map(a=>a.id));
 for(const s of r.sources)for(const role of s.roles){assert.ok((role.actorIds??[]).every(id=>actors.includes(id)));assert.equal(role.selected,null);}
 for(let j=0;j<r.frames.length;j++){
 const f=r.frames[j],b=r.base.base.base.frames[j],p=r.base.frames[j];
 assert.equal(f.contacts.length,b.contacts.reduce((n,c)=>n+c.slots.filter(k=>['year','month','day','hour'].includes(k)).length,0));
 for(const c of f.contacts){
 const q=b.contacts.find(x=>x.id===c.contactId),palace=r.palace.palaces.find(x=>x.id===c.palaceId);
 assert.equal(q.layer,palace.layer);assert.ok(q.slots.includes(palace.position));assert.ok(palace.available);
 assert.deepEqual(c.directActorIds,c.layer==='stem'?palace.occupants.map(a=>a.id):[]);
 assert.deepEqual(c.contextActorIds,c.layer==='branch'?palace.occupants.map(a=>a.id):[]);
 direct+=c.directActorIds.length;hidden+=c.contextActorIds.length;
 }
 for(const v of f.linkViews){assert.ok(v.directContactIds.every(id=>f.contacts.some(c=>c.id===id)));assert.ok(v.contextPalaceIds.every(id=>r.palace.palaces.some(p=>p.id===id)));linked++;}
 for(const v of f.pairViews){assert.ok(p.pairs.some(q=>q.id===v.id));assert.ok(v.contactIds.every(id=>f.contacts.some(c=>c.id===id)));}
 for(const v of f.roleViews){
 const role=r.sources.find(s=>s.id===v.sourceId).roles.find(q=>q.id===v.roleId);
 for(const [field,actorField] of [['directActorContacts','directActorIds'],['hiddenContextContacts','contextActorIds']])for(const link of v[field])assert.ok(link.actorIds.every(id=>(role.actorIds??[]).includes(id)&&f.contacts.find(c=>c.id===link.contactId)[actorField].includes(id)));
 assert.equal(v.selected,null);
 }
 }
 }
 assert.ok(direct>0&&hidden>0&&linked>0);
});
test('optional explicit source convention and restricted scope',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0};
 const r=analyzeDynamicPalace({...opts,birth,gender:'남'});
 assert.equal(r.kinshipStatus,'convention-required');assert.deepEqual(r.sources,[]);assert.deepEqual(r.base,analyzeDynamicPillarPairs({...opts,birth,gender:'남',policy:DYNAMIC_PILLAR_PAIRS_VERSION}));
 const q=analyzeDynamicPalace({...opts,birth,birthBasis:'provisional-chart',kinshipConvention:'classical-male-chart'});
 assert.deepEqual(q.palace.palaces,[]);assert.deepEqual(q.sources,[]);assert.ok(q.frames.every(f=>!f.contacts.length&&!f.roleViews.length));
 assert.throws(()=>analyzeDynamicPalace({...opts,birth,palaceConvention:'bad'}));
});
