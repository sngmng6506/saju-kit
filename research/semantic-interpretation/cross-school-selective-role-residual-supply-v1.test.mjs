import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeSelectiveRoleResidualSupply,SELECTIVE_ROLE_RESIDUAL_SUPPLY_VERSION} from 'saju-kit/service';
import {projectResidualRoleSupply} from '../../src/features/pattern/selective-role-residual-supply.js';
test('restricted donor and helper pressure do not become residual supply',()=>{
 const actors=[{id:'r',element:'fire'},{id:'p',element:'earth'},{id:'h',element:'water'},{id:'d',element:'fire'}];
 const hidden=[{id:'f',nativeActorId:null,bridges:[{rootId:'rf'},{rootId:'df'}]}];
 const profile=(actorId,element,rootIds,donors=[])=>({actorId,element,rootIds,exactRootIds:rootIds,donors,rootedGenerationIds:donors.map(d=>d.actorId),combinationContactIds:[]});
 const donor=(actorId,rootIds)=>({actorId,kind:'generation',rootIds,combinationContactIds:[]});
 const profiles=[profile('r','fire',['rf']),profile('p','earth',[],[donor('r',['rf']),donor('d',['df'])]),profile('h','water',[]),profile('d','fire',['df'])];
 const context={id:'x',motif:'m',mechanism:'control',candidateIds:[],roles:{helper:'h',restricted:'r',preserved:'p'},participants:[{actorId:'r',layer:'visible',roots:[],combinationContactIds:[]},{actorId:'p',layer:'visible',roots:[],combinationContactIds:[]}]};
 const r=projectResidualRoleSupply(context,{actors,profiles,hidden,completeScope:true});
 assert.equal(r.preserved.donors[0].dependsOnRestricted,true);assert.equal(r.preserved.donors[1].helperControlObserved,true);
 assert.deepEqual(r.preserved.screenedDonorIds,[]);assert.equal(r.actualPreservation,null);
});
test('36 charts: one residual comparison per exact context with shared physical supply retained',()=>{
 let rows=0,hidden=0,screened=0,shared=0;
 for(let i=0;i<36;i++){
 const r=analyzeSelectiveRoleResidualSupply({birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:SELECTIVE_ROLE_RESIDUAL_SUPPLY_VERSION});
 const access=r.base.base.resource.base.synthesis.comparison.interaction.synthesis.base.hidden.transit.access;
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const old=r.base.frames[0].scenarios[j],h=access.frames[0].scenarios[j],c=access.capacity.frames[0].scenarios[j];
 const physical=new Set(h.hidden.map(x=>x.id)),profiles=new Map(c.profiles.map(p=>[p.actorId,p]));
 assert.deepEqual(s.reviews.map(x=>x.contextId),old.contexts.map(x=>x.id));
 for(const x of s.reviews){
 const ctx=old.contexts.find(z=>z.id===x.contextId);
 assert.equal(x.restricted.actorId,ctx.roles.restricted);assert.equal(x.preserved.actorId,ctx.roles.preserved);
 for(const p of [x.restricted,x.preserved]){
 assert.ok([...p.directRootIds,...p.directContextIds,...p.screenedPhysicalRootIds].every(id=>physical.has(id)));
 if(p.layer==='hidden'){hidden++;assert.deepEqual(p.directRootIds,[]);assert.deepEqual(p.donors,[]);}
 else assert.ok(profiles.has(p.actorId));
 assert.deepEqual(p.screenedDonorIds,p.donors.filter(d=>d.nativeRooted&&!d.dependsOnRestricted&&!d.helperControlObserved).map(d=>d.actorId));
 if(p.screenedDonorIds.length)screened++;
 assert.equal(p.actualResidualForce,null);
 if(!s.completeScope)assert.equal(p.state,'scope-incomplete');
 }
 assert.deepEqual(x.sharedScreenedSupplyRootIds,x.restricted.screenedPhysicalRootIds.filter(id=>x.preserved.screenedPhysicalRootIds.includes(id)));
 if(x.sharedScreenedSupplyRootIds.length||x.sharedContextRootIds.length)shared++;
 assert.equal(x.actualPreservation,null);rows++;
 }
 }
 }
 assert.ok(rows>0);
 console.log('V56_RESIDUAL_SUPPLY '+JSON.stringify({rows,hidden,screened,shared}));
});
test('restricted scope returns no comparisons',()=>{
 const r=analyzeSelectiveRoleResidualSupply({birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun'],policy:SELECTIVE_ROLE_RESIDUAL_SUPPLY_VERSION});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].scenarios,[]);
});
