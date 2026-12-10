import test from 'node:test';
import assert from 'node:assert/strict';
import {singleRootCuts,reviewRootExclusionScenario,reviewRootDependencies} from './v58-root-dependency.mjs';
const s=(requiredSupplies,mandatoryBridgeRoots=[])=>({requiredSupplies,mandatoryBridgeRoots});
test('exact single physical root cuts across alternative witnesses and mandatory projected bridges',()=>{
 assert.deepEqual(singleRootCuts([s([['a','b'],['a']])]),['a']);
 assert.deepEqual(singleRootCuts([s([['a']]),s([['b']])]),[]);
 assert.deepEqual(singleRootCuts([s([['a','b']],['a']),s([['a']])]),['a']);
 assert.deepEqual(singleRootCuts([s([['a','a']])]),['a']);
 assert.throws(()=>singleRootCuts([s([[]])]));
 const roots=['a','b','c'],opts=Array.from({length:7},(_,i)=>roots.filter((_,j)=>(i+1)&(1<<j)));let cases=0;
 for(const a of opts)for(const b of opts)for(const c of opts)for(const d of opts)for(const bridge of [[],['a']]){
 const sources=[s([a,b],bridge),s([c,d])],expected=roots.filter(r=>sources.every(x=>x.mandatoryBridgeRoots.includes(r)||x.requiredSupplies.some(z=>z.every(q=>q===r))));
 assert.deepEqual(singleRootCuts(sources),expected);cases++;
 }
 assert.equal(cases,4802);
});
test('screen loss retracts true to unknown, not false; both threat and support can lose coverage',()=>{
 const f={candidateId:'c',supports:['s'],threats:[{threatId:'d',rescueIds:[]}],variables:['s','d'],actualFormation:null};
 const routes=[{routeId:'s',singleRootCuts:['a']},{routeId:'d',singleRootCuts:['a']}];
 const x=reviewRootExclusionScenario(f,routes,'a');
 assert.deepEqual(x.lostRouteIds,['s','d']);assert.equal(x.before,'modeled-condition-blocked');assert.equal(x.after,'modeled-conditions-unresolved');assert.equal(x.actualFormation,null);
});
test('direct root and alternative grounded donor share physical identity rather than vote count',()=>{
 const edge={kind:'generate',fromActorId:'source',toActorId:'target'},w={ruleId:'rule',witnessId:'w',edges:[edge]};
 const route={id:'r',kind:'support',grounded:true,sources:[{type:'original',ruleId:'rule',witnessId:'w',alternativeId:null,grounded:true}]};
 const make=donorPhysical=>({legacy:{hidden:[{id:'a',bridges:[{rootId:'direct'},...(donorPhysical==='a'?[{rootId:'donor'}]:[])]},...(donorPhysical==='b'?[{id:'b',bridges:[{rootId:'donor'}]}]:[])],projectedCandidates:[{candidateId:'c',witnesses:[]}],legacy:{candidates:[{candidateId:'c',witnesses:[w]}],profiles:[{actorId:'source',rootIds:['direct'],rootedGenerationIds:['giver']},{actorId:'giver',rootIds:['donor'],combinationContactIds:[]}]}}});
 const c={candidateId:'c',routes:[route]};
 assert.deepEqual(reviewRootDependencies(make('a'),c)[0].singleRootCuts,['a']);
 assert.deepEqual(reviewRootDependencies(make('b'),c)[0].singleRootCuts,[]);
});
