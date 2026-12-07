import test from 'node:test';
import assert from 'node:assert/strict';
import {projectFunctionalObjectives} from './domain-functional-objectives-v1.mjs';
const actors=['food','resource','killing','wealth'].map(id=>({id}));
const packet=reading=>({pattern:{candidateIds:['p'],reading},specialInterpretation:null});
const transition={id:'t',source:'source',foodId:'food',resourceId:'resource',killingId:'killing',requirements:[{id:'mediation',state:'unresolved'}],wealthScope:{visibleState:'not-observed'},competingObjectives:[{id:'preserve-food-use'}]};
const placement={id:'p1',source:'source',foodId:'food',wealthId:'wealth',killingId:'killing',applicability:'matched',requirements:[]};
const regulation={source:'source',route:{ruleId:'r',witnessId:'w',roles:{helper:{id:'wealth'},target:{id:'resource'}},structuralState:'unresolved'},requirements:['resource-excess']};
const candidate=(reading,preferredRoles=[],id='p')=>({candidateId:id,reading,preferredRoles,alternatives:{transitions:[transition],placements:[placement],regulation:[regulation]}});
test('exact selected transition preferred; other objectives remain conditional',()=>{
 const c=candidate('transition-favored',[{purpose:'killing-resource-mediation',reference:'t',actorId:'resource'}]);
 const before=JSON.stringify(c),r=projectFunctionalObjectives(packet(c.reading),[c],actors);
 assert.equal(r.length,3);assert.equal(r[0].priority,'preferred-interpretation');
 assert.ok(r.slice(1).every(x=>x.priority==='conditional-alternative'));
 assert.deepEqual(r[0].competingObjectives,transition.competingObjectives);
 assert.ok(r.every(x=>x.effective===null));assert.equal(JSON.stringify(c),before);
});
test('candidate-local preference does not become chart preference',()=>{
 const c=candidate('regulation-favored',[{purpose:'moderate-excess-resource',reference:JSON.stringify(['r','w']),actorId:'wealth'}]);
 const r=projectFunctionalObjectives(packet('mixed'),[c],actors);
 assert.equal(r[2].priority,'candidate-local-preference');
 assert.deepEqual(r[2].actorIds,['wealth','resource']);
});
test('placement mismatch cannot be promoted and special or alternative candidates are excluded',()=>{
 const c=candidate('positioned-formation-favored');
 assert.equal(projectFunctionalObjectives(packet(c.reading),[c],actors)[1].priority,'preferred-interpretation');
 const mismatch={...c,alternatives:{...c.alternatives,placements:[{...placement,applicability:'not-matched'}]}};
 assert.equal(projectFunctionalObjectives(packet(c.reading),[mismatch],actors)[1].priority,'conditional-alternative');
 assert.deepEqual(projectFunctionalObjectives({...packet(c.reading),specialInterpretation:{}},[c],actors),[]);
 assert.deepEqual(projectFunctionalObjectives(packet(c.reading),[{...c,candidateId:'other'}],actors),[]);
 assert.deepEqual(projectFunctionalObjectives({pattern:null},[c],actors),[]);
});
