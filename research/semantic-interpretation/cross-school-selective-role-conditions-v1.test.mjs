import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeSelectiveRoleConditions,SELECTIVE_ROLE_CONDITIONS_VERSION} from 'saju-kit/service';
import {projectSelectiveRoleConditions} from '../../src/features/pattern/selective-role-conditions.js';
const root={id:'["month","정"]',slot:'month',stem:'정',role:'principal',match:'exact-stem',clashExposed:true,clashRefs:['clash']};
test('branch clash exposure does not selectively remove killing while preserving officer',()=>{
 const actors=[{id:'hidden:month:정',stem:'정',element:'fire',tenGod:'편관',layer:'hidden',scope:'natal',slot:'month',roots:[root]},
 {id:'visible:year',stem:'병',element:'fire',tenGod:'정관',layer:'visible',scope:'natal',slot:'year',roots:[{...root,match:'same-element'}]}];
 const input={actors,contacts:[{id:'clash',type:'branch.clash',slots:['year','month']}],candidates:[{id:'officer',family:'officer',stems:['병']}],completeScope:true};
 const [r]=projectSelectiveRoleConditions(input);
 assert.deepEqual(r.comparison.sharedExposedPhysicalRootIds,[root.id]);assert.deepEqual(r.comparison.preservedUnclashedSubstantialRootIds,[]);
 assert.equal(r.comparison.state,'shared-operation-context-review');assert.equal(r.actualPreservation,null);
 assert.equal(projectSelectiveRoleConditions({...input,completeScope:false})[0].comparison.state,'scope-incomplete');
});
test('36 charts: active roles, physical roots, and contact scope retained',()=>{
 let rows=0,arrivals=0,shared=0;
 for(let i=0;i<36;i++){
 const r=analyzeSelectiveRoleConditions({birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:SELECTIVE_ROLE_CONDITIONS_VERSION});
 const access=r.base.resource.base.synthesis.comparison.interaction.synthesis.base.hidden.transit.access;
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const a=access.frames[0].scenarios[j],c=access.capacity.frames[0].scenarios[j],profiles=new Set(c.profiles.map(p=>p.actorId)),physical=new Map(a.hidden.map(h=>[h.id,h]));
 const contacts=new Set(access.capacity.v2.review.action.frames[0].contacts.filter(c=>c.requiredTransitLayers.every(l=>s.activeLayers.includes(l))).map(c=>c.id));
 for(const x of s.contexts){
 assert.equal(x.actualRestriction,null);assert.equal(x.actualPreservation,null);assert.equal(x.actualSelection,null);
 if(x.mechanism!=='direct-stem-control')assert.ok(contacts.has(x.detail.contactId));
 for(const p of x.participants){
 assert.ok(profiles.has(p.actorId)||a.hidden.some(h=>h.nativeActorId===p.actorId));
 assert.ok(p.roots.every(z=>physical.has(z.id)));
 assert.ok(p.combinationContactIds.every(id=>contacts.has(id)));
 }
 for(const id of x.comparison.sharedExposedPhysicalRootIds){assert.ok(x.comparison.restrictedExposedRootIds.includes(id));assert.ok(x.comparison.preservedExposedRootIds.includes(id));}
 if(!s.completeScope)assert.equal(x.comparison.state,'scope-incomplete');
 if(x.participants.some(p=>p.scope==='transit'))arrivals++;if(x.comparison.sharedExposedPhysicalRootIds.length)shared++;rows++;
 }
 }
 }
 assert.ok(rows>0);
 console.log('V56_SELECTIVE_ROLE_CONDITIONS '+JSON.stringify({rows,arrivals,shared}));
});
