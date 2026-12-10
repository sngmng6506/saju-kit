import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewBodyUseScenario} from '../../src/features/pattern/formation-body-use-compatibility.js';
const route=(id,kind,roles,threatRouteIds=[])=>({id,kind,roles,grounded:true,threatRouteIds});
const edge=(id,fromActorId,toActorId,kind)=>({id,fromActorId,toActorId,kind});
const c={candidateId:'c',routes:[route('s','support',{helper:'u'}),route('d','damage',{controller:'x',target:'b'}),route('r','rescue',{helper:'u',controller:'x',target:'b'},['d'])]};
const i={footprints:[{routeId:'s',edges:[edge('a','u','b','generate')]},{routeId:'d',edges:[edge('b','x','b','control')]},{routeId:'r',edges:[edge('b','x','b','control'),edge('c','u','x','control')]}]};
const f={candidateId:'c',supports:['s'],threats:[{threatId:'d',rescueIds:['r']}],variables:['s','d','r'],actualFormation:null};
test('exact body target and use helper identify rescue without double-counting inherited threat',()=>{
 const sc={id:'ctx',assumption:'conditional',bodyActorIds:['b'],useActorIds:['u']},q=reviewBodyUseScenario(f,c,i,'day-month',sc);
 assert.deepEqual(q.partition.positiveIds,['s','r']);assert.deepEqual(q.partition.damageIds,['d']);assert.deepEqual(q.rescueLinks,[{rescueRouteId:'r',threatRouteId:'d',helperActorIds:['u'],actualRecovery:null}]);assert.equal(q.refs.find(x=>x.routeId==='r').bodyPressure,false);assert.equal(q.partition.bothEffectiveCompatibleWithModeledFormation,true);
 const x=reviewBodyUseScenario(f,c,i,'day-month',sc,new Map([['r',false]]));assert.equal(x.partition.damageAbsenceRequiredForModeledFormation,true);
 assert.equal(x.actualUse,null);
});
test('shared roles do not transfer injury to a different body occurrence; empty roles remain unavailable',()=>{
 const sc={id:'ctx',assumption:'conditional',bodyActorIds:['other'],useActorIds:['u']},x=reviewBodyUseScenario(f,c,i,'day-month',sc);
 assert.deepEqual(x.partition.damageIds,[]);assert.deepEqual(x.rescueLinks,[]);
 assert.equal(reviewBodyUseScenario(f,c,i,'day-month',{...sc,useActorIds:[]}).partition,null);
 const y=reviewBodyUseScenario(f,c,i,'day-month',{...sc,bodyActorIds:['b'],useActorIds:['x']});assert.deepEqual(y.partition.positiveIds,[]);assert.deepEqual(y.rescueLinks,[]);
});
