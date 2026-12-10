import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeSelectiveRoleJudgment,selectSelectiveRoleEvidence,SELECTIVE_ROLE_JUDGMENT_VERSION,selectClassicalStrategyEvidence} from 'saju-kit/service';
import {linkSelectiveRoleContext} from '../../src/features/service/selective-role-judgment-v1.js';
test('same stem without exact role identity does not create a candidate link',()=>{
 const c={roles:{restricted:'a',preserved:'b'},candidateIds:[],comparison:{restrictedExposedRootIds:[],preservedExposedRootIds:[]},mechanism:'direct-stem-control'};
 const residual={preserved:{layer:'visible'},sharedContextRootIds:[],sharedScreenedSupplyRootIds:[]};
 const can=[{candidateId:'c',routes:[{id:'r',roles:{helper:'other'},kind:'support',grounded:true,threatRouteIds:[]}]}];
 const methods=[{candidateId:'c',branches:[]}];
 assert.deepEqual(linkSelectiveRoleContext(c,residual,can,[],methods),[]);
 can[0].routes[0].roles.helper='b';
 const [l]=linkSelectiveRoleContext(c,residual,can,[],methods);
 assert.equal(l.nativeMembership,false);assert.equal(l.routes[0].roleMatches[0].actorId,'b');assert.equal(l.actualFormation,null);
});
test('36 charts: selected links preserve V55 packet, exact context and candidate scope',()=>{
 let contexts=0,links=0,routeRefs=0,selected=0;
 for(let i=0;i<36;i++){
 const r=analyzeSelectiveRoleJudgment({birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:SELECTIVE_ROLE_JUDGMENT_VERSION});
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const query={frameIndex:0,activeLayers:s.activeLayers},p=selectSelectiveRoleEvidence(r,query);
 assert.deepEqual(p.legacy,selectClassicalStrategyEvidence(r.transit.base.base.base,query));
 assert.deepEqual(p.links,s.links);assert.deepEqual(p.contexts,r.transit.base.base.frames[0].scenarios[j].contexts);assert.deepEqual(p.residualReviews,r.transit.base.frames[0].scenarios[j].reviews);
 assert.deepEqual(p.contexts.map(x=>x.id),p.links.map(x=>x.contextId));
 for(const c of p.legacy.legacy.methodCandidates){
 const q=selectSelectiveRoleEvidence(r,{...query,candidateId:c.candidateId});
 const expected=p.links.map(x=>({...x,candidates:x.candidates.filter(l=>l.candidateId===c.candidateId)})).filter(x=>x.candidates.length);
 assert.deepEqual(q.links,expected);assert.deepEqual(q.contexts,p.contexts.filter(x=>expected.some(l=>l.contextId===x.id)));selected++;
 }
 for(const x of p.links)for(const l of x.candidates){links++;routeRefs+=l.routes.length;assert.equal(l.actualUsefulElement,null);}
 contexts+=p.contexts.length;assert.equal(p.actualOutcome,null);
 }
 }
 assert.ok(contexts>0&&selected>0);
 console.log('V56_SELECTIVE_JUDGMENT '+JSON.stringify({contexts,links,routeRefs,selected}));
});
test('restricted chart returns empty role evidence',()=>{
 const r=analyzeSelectiveRoleJudgment({birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun'],policy:SELECTIVE_ROLE_JUDGMENT_VERSION});
 const p=selectSelectiveRoleEvidence(r,{frameIndex:0});assert.equal(p.status,'restricted');assert.deepEqual(p.contexts,[]);assert.deepEqual(p.links,[]);
});
