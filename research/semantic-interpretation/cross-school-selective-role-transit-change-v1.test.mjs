import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeSelectiveRoleTransitChanges,SELECTIVE_ROLE_TRANSIT_CHANGE_VERSION} from 'saju-kit/service';
import {compareResidualRoleProfiles,roleSupplyConditionSets,projectSelectiveRoleTransitChanges} from '../../src/features/service/selective-role-transit-change-v1.js';
const profile=(id,roots=[])=>({actorId:id,layer:'visible',directRootIds:roots,directContextIds:roots,screenedPhysicalRootIds:roots,screenedDonorIds:[],projectionReviews:[],combinationContactIds:[],donors:[],state:roots.length?'direct-root-context-observed':'no-covered-residual-supply'});
test('exact role loses and gains different physical roots without actual recovery',()=>{
 const row=compareResidualRoleProfiles(profile('p',['old']),profile('p',['new']),true);
 assert.equal(row.state,'mixed-supply-context-change');assert.deepEqual(row.direct,{added:['new'],lost:['old']});assert.equal(row.actualRecovery,null);
 assert.throws(()=>compareResidualRoleProfiles(profile('p'),profile('q'),true));
 assert.equal(compareResidualRoleProfiles(profile('p'),profile('p',['new']),false).state,'scope-incomplete');
});
test('condition sets retain nonmonotone observations and partial absence',()=>{
 const rows=[{activeLayers:[],review:false},{activeLayers:['seun'],review:true},{activeLayers:['seun','wolun'],review:false}];
 const complete=roleSupplyConditionSets(rows,x=>x,true);
 assert.equal(complete.nonmonotone,true);assert.deepEqual(complete.minimalObservedLayerSets,[['seun']]);
 const partial=roleSupplyConditionSets(rows,x=>x,false);assert.equal(partial.nonmonotone,null);assert.deepEqual(partial.notObservedLayerSets,[]);assert.equal(partial.unresolvedLayerSets.length,2);
});
test('context appearance is not a matched supply change',()=>{
 const review={contextId:'x',motif:'m',candidateIds:[],restricted:profile('r'),preserved:profile('p',['a']),sharedScreenedSupplyRootIds:[],preservedDistinctRootIds:['a']};
 const r=projectSelectiveRoleTransitChanges({status:'diagnostic',completeHour:true,frames:[{index:0,target:{},status:'diagnostic',scenarios:[{activeLayers:[],completeScope:true,reviews:[]},{activeLayers:['seun'],completeScope:true,reviews:[review]}]}]});
 const f=r.frames[0];assert.deepEqual(f.baselineToCurrent.newContextIds,['x']);assert.deepEqual(f.baselineToCurrent.matched,[]);
 assert.deepEqual(f.dependencies[0].outsideContextLayerSets,[[]]);assert.deepEqual(f.dependencies[0].preserved.direct.notObservedLayerSets,[]);assert.equal(f.dependencies[0].actualRecovery,null);
});
test('36 charts: all available layer subsets and exact context supply differences',()=>{
 let comparisons=0,matched=0,newContexts=0,changes=0,dependencies=0,nonmonotone=0;
 for(let i=0;i<36;i++){
 const r=analyzeSelectiveRoleTransitChanges({birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:SELECTIVE_ROLE_TRANSIT_CHANGE_VERSION});
 const old=r.base.frames[0],f=r.frames[0],layers=old.scenarios.at(-1).activeLayers,n=layers.length;
 assert.equal(f.layerComparisons.length,n*2**(n-1));
 const lookup=xs=>old.scenarios.find(s=>JSON.stringify([...s.activeLayers].sort())===JSON.stringify([...xs].sort()));
 for(const q of [f.baselineToCurrent,...f.layerComparisons]){
 const a=lookup(q.fromLayers),b=lookup(q.toLayers);
 assert.deepEqual(q.newContextIds,b.reviews.filter(x=>!a.reviews.some(y=>x.contextId===y.contextId)).map(x=>x.contextId));
 assert.deepEqual(q.missingContextIds,a.reviews.filter(x=>!b.reviews.some(y=>x.contextId===y.contextId)).map(x=>x.contextId));
 assert.equal(q.matched.length,b.reviews.length-q.newContextIds.length);
 for(const m of q.matched){const p=a.reviews.find(x=>x.contextId===m.contextId),t=b.reviews.find(x=>x.contextId===m.contextId);assert.deepEqual(m.preserved,compareResidualRoleProfiles(p.preserved,t.preserved,q.completeScope));assert.deepEqual(m.restricted,compareResidualRoleProfiles(p.restricted,t.restricted,q.completeScope));if(!['unchanged-covered-context','scope-incomplete'].includes(m.preserved.state))changes++;matched++;}
 newContexts+=q.newContextIds.length;comparisons++;
 }
 for(const d of f.dependencies){assert.equal(d.presenceLayerSets.length+d.outsideContextLayerSets.length,old.scenarios.length);assert.equal(d.actualRecovery,null);for(const row of [...Object.values(d.restricted),...Object.values(d.preserved),d.distinctPreservedRoot]){assert.equal(row.observedLayerSets.length+row.notObservedLayerSets.length+row.unresolvedLayerSets.length,d.presenceLayerSets.length);if(row.nonmonotone)nonmonotone++;}dependencies++;}
 }
 assert.ok(comparisons>0&&dependencies>0&&newContexts>0);
 console.log('V56_ROLE_TRANSIT_CHANGE '+JSON.stringify({comparisons,matched,newContexts,changes,dependencies,nonmonotone}));
});
