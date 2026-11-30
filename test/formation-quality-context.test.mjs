import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateFormationQuality} from '../scripts/lib/formation-quality-context.mjs';
const candidate={id:'focal',target:'earth',slots:['stem:day','stem:hour']};
const baseline={candidateId:'focal',target:'earth',formationState:'supported',conditionalFormation:'formed'};
const node=(id,slot)=>({id,slot});
const a=node('year:stem','stem:year'),t=node('month:branch:earth','branch:month'),m=node('month:stem','stem:month'),u=node('day:branch:earth','branch:day');
const route=(id,purpose,actors,recipient,type='control',screen=true)=>({id,purposes:[purpose],actors,recipient,edges:actors.map((a,i)=>({from:a.id,to:actors[i+1]?.id??recipient.id,type})),features:{allActorsAnchored:screen,allEdgesLocal:true,participantDependency:false}});
const attack=route('attack','target-damage',[a],t);
const run=(routes=[],others=[],competitors=[],completeHour=true,edges=[])=>evaluateFormationQuality({baseline,candidate,routes,joint:{nodes:[candidate,...others],edges},competitors,completeHour});
test('rescue must target the exact attacking occurrence and never cancel damage',()=>{
 const r=run([attack,route('right','pressure-control',[m],a),route('wrong','pressure-control',[m],u)]);
 const q=r.issues[0];assert.deepEqual(q.rescue.map(x=>x.routeId),['right']);
 assert.equal(q.states['pressure-context'],'supported');assert.equal(q.states['rescue-context'],'supported');
 assert.equal(q.damageConfirmed,null);assert.equal(q.rescueConfirmed,null);assert.equal(r.conditionalFormation,'formed');
});
test('mediation must connect exact endpoints through three different physical slots',()=>{
 const r=run([attack,route('right','mediation',[a,m],t,'generate'),route('wrong','mediation',[a,m],u,'generate'),route('same-slot','mediation',[a,node('same','stem:year')],t,'generate')]);
 assert.deepEqual(r.issues[0].rescue.map(x=>x.routeId),['right']);
});
test('other formation pressure and binding are conditional and cannot share slots',()=>{
 const other={id:'other',layer:'stem',target:'wood',slots:['stem:year','stem:month'],allocationEligible:true};
 const overlap={...other,id:'overlap',slots:['stem:year','stem:day']};
 const r=run([attack],[other,overlap]);
 assert.equal(r.conditionalInteractions.length,1);
 assert.deepEqual(r.issues[0].rescue.map(x=>x.assumedCandidateId),['other']);
 assert.equal(r.issues[0].states['rescue-context'],'unresolved');
 assert.equal(r.issues[0].states['conditional-rescue-context'],'supported');
 assert.equal(r.issues[1].damageConfirmed,null);
 assert.equal(run([attack],[other],[],true,[{left:'focal',right:'other',allocationExclusive:true}]).conditionalInteractions.length,0);
});
test('competition rescue and generator pressure remain separate',()=>{
 const r=run([route('g','generator-pressure',[a],m),route('c','pressure-control',[u],a)],[],[{id:'competitor',other:'year',shared:'day',flankingAdjacent:true}]);
 assert.deepEqual(r.issues.map(x=>x.kind),['generator-pressure','competition']);
 assert.ok(r.issues.every(x=>x.states['rescue-context']==='supported'));
 assert.equal(r.qualityConclusion,null);
});
test('missing or unscreened rescue is not proof of damage or intact quality',()=>{
 const r=run([attack,route('weak','pressure-control',[m],a,'control',false)],[],[],false);
 assert.equal(r.issues[0].proof.status,'partial');assert.equal(r.issues[0].states['rescue-context'],'unresolved');
 assert.equal(r.qualityConclusion,null);assert.equal(r.selectionAuthority,false);
 assert.equal(run().qualityConclusion,null);
});

test('counterattack by the damaged recipient is not independent rescue',()=>{
 const r=run([attack,route('reverse','pressure-control',[t],a)]);
 assert.deepEqual(r.issues[0].rescue,[]);
 assert.equal(r.issues[0].states['rescue-context'],'unresolved');
});
