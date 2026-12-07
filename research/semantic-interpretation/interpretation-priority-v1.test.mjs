import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeInterpretationPriority,projectInterpretationPriority,INTERPRETATION_PRIORITY_VERSION} from '../../src/features/interpretation/interpretation-priority-v1.js';
import {analyzeInterpretationMethods,INTERPRETATION_METHODS_VERSION} from '../../src/features/interpretation/interpretation-methods-v1.js';
const u={status:'ordinary',limitations:[],judgment:{},actors:[{actorId:'x'}],routes:[{id:'r',participants:{helper:{id:'x'}}}],units:[{id:'c'}],objectives:[{id:'p',priority:'preferred-interpretation',actorIds:['x']},{id:'q',priority:'candidate-local-preference',actorIds:['x']}],conflictReview:[],conditions:[],methodReview:null};
const l={groupId:'s',actorIds:['x','y'],coLocatedActorIds:['x','y']};
const a={status:'diagnostic',scope:'ordinary',roles:[{actorId:'x'}],unresolvedRoleIds:[],limitations:[],context:{actors:[],palaces:[],stages:{},shinsal:{},kinship:[],links:[l],limitations:[]}};
test('native priority is invariant to auxiliary duplicates and unrelated actors',()=>{
 const x=projectInterpretationPriority(u,a),y=projectInterpretationPriority(u,{...a,context:{...a.context,links:[l,l]}});
 assert.deepEqual(x.priority,y.priority);assert.deepEqual(x.priority.sections[1].preferredObjectiveIds,['p']);assert.deepEqual(x.priority.sections[1].candidateLocalObjectiveIds,['q']);assert.equal(x.priority.withinSectionOrder,null);
 assert.deepEqual(x.auxiliary.links[0].actorIds,['x']);assert.deepEqual(x.auxiliary.links[0].contextRouteIds,['r']);assert.equal(x.auxiliary.links[0].priorityEffect,null);
});
test('calendar parity and reference closure',()=>{
 const i={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart'};
 const x=analyzeInterpretationPriority({...i,policy:INTERPRETATION_PRIORITY_VERSION}),y=analyzeInterpretationMethods({...i,policy:INTERPRETATION_METHODS_VERSION});
 assert.deepEqual(x.judgment,y.judgment);assert.deepEqual(x.routes,y.routes);assert.ok(x.auxiliary);
 const ids=new Set(x.routes.map(r=>r.id)),os=new Set(x.objectives.map(o=>o.id)),groups=new Set(x.auxiliary.shinsal.targetGroups.map(g=>g.id));
 for(const l of x.auxiliary.links){assert.ok(groups.has(l.groupId));assert.ok(l.contextRouteIds.every(id=>ids.has(id)));assert.ok(l.contextObjectiveIds.every(id=>os.has(id)));}
});
test('restricted inputs suppress priority and auxiliary context',()=>{
 const i={birth:{y:2000,m:2,d:9},birthBasis:'verified-chart',policy:INTERPRETATION_PRIORITY_VERSION};
 const x=analyzeInterpretationPriority(i);assert.equal(x.priority.status,'restricted');assert.deepEqual(x.priority.sections,[]);assert.equal(x.auxiliary,null);
});
