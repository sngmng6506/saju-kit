import test from 'node:test';
import assert from 'node:assert/strict';
import {auditOppositionEnvelope,inspectOppositionEnvelope} from '../scripts/lib/opposition-envelope.mjs';
test('all parity-valid day/partner layouts are included, no decision authority',()=>{
 const r=auditOppositionEnvelope();
 assert.equal(r.layouts,155520);
 assert.equal(Object.values(r.counts).reduce((n,x)=>n+x.layouts,0),r.layouts);
 assert.equal(Object.values(r.counts).reduce((n,x)=>n+x.eligible,0),r.eligible);
 assert.equal(r.routeGateEvaluated,false);assert.equal(r.authority,false);
});
test('original contrast passes necessary screen under both readings; affirmed contrasts need not',()=>{
 assert.equal(inspectOppositionEnvelope('임',['자','묘','신','사']).possible,true);
 assert.equal(inspectOppositionEnvelope('임',['오','묘','신','사']).possible,true);
 assert.equal(inspectOppositionEnvelope('정',['미','인','사','인']).possible,false);
 assert.equal(inspectOppositionEnvelope('무',['해','사','오','진']).possible,false);
});
test('day master same as target is excluded by the frozen day-root contract',()=>{
 for(const s of ['기','경'])assert.equal(inspectOppositionEnvelope(s,['축','술','미','축']).premises.daySeatOriginalRootObserved,false);
});

test('frozen structural support has asymmetric reachable scope',()=>{
 const r=auditOppositionEnvelope();
 assert.equal(r.eligible,1043);
 assert.deepEqual(Object.fromEntries(Object.entries(r.counts).map(([k,v])=>[k,v.eligible])),{earth:0,metal:0,water:581,wood:305,fire:157});
});
