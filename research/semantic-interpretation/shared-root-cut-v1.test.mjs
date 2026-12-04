import test from 'node:test';
import assert from 'node:assert/strict';
import {compileReplenishmentNetwork} from '../../src/features/pattern/outcome-replenishment-network.js';
import {compileIndependentSupply} from '../../src/features/pattern/outcome-independent-supply.js';
import {positiveProofFrontier} from '../../src/features/pattern/outcome-positive-frontier.js';
import {queryPositiveProofConstraints} from '../../src/features/pattern/outcome-frontier-constraints.js';
const key=(...xs)=>JSON.stringify(xs);
function build(shared,completeHour=true){
 const nodes=[{id:'a',rootIds:[]},{id:'b',rootIds:['r']},{id:'c',rootIds:[shared?'r':'s']}];
 const links=[{id:'ba',from:'b',to:'a',kind:'generate'},{id:'ca',from:'c',to:'a',kind:'generate'}];
 const base=compileReplenishmentNetwork({completeHour,nodes,links,targets:['a']});
 const independent=compileIndependentSupply({packet:base.packet,nodes,targetId:'a'});
 assert.equal(independent.status,'diagnostic');
 const packet={...base.packet,propositions:[...base.packet.propositions,...independent.propositions],rules:[...base.packet.rules,...independent.rules]};
 return {packet,target:independent.propositionId};
}
function inspect(shared){
 const {packet,target}=build(shared);
 const f=positiveProofFrontier(packet);
 assert.equal(f.status,'diagnostic');
 const terms=f.frontiers.find(x=>x.id===target).terms;
 assert.equal(terms.length,2);
 const vars=[...new Set(terms.flat())].sort();
 // Exhaustive small-fixture oracle only, not a production cut solver.
 const subsets=Array.from({length:2**vars.length},(_,mask)=>vars.filter((_,i)=>mask&(1<<i)));
 const cuts=subsets.filter(c=>terms.every(t=>t.some(x=>c.includes(x))));
 const min=Math.min(...cuts.map(c=>c.length));
 const q=queryPositiveProofConstraints(packet,subsets.map((c,i)=>({id:String(i),required:[target],excluded:[],fixed:c.map(id=>({id,value:false}))})));
 assert.equal(q.status,'diagnostic',q.reason);
 for(const [i,c] of subsets.entries())assert.equal(q.queries[i].feasible,!cuts.includes(c));
 assert.equal(q.effective,null);
 return {min,cuts:cuts.filter(c=>c.length===min)};
}
test('shared physical retention is a single common cut despite distinct donors',()=>{
 const q=inspect(true);
 assert.equal(q.min,1);
 assert.deepEqual(q.cuts,[[key('slot-retained','r')]]);
});
test('separate roots require two independent assumption cuts in this fixture',()=>{
 const q=inspect(false);
 assert.equal(q.min,2);
 assert.equal(q.cuts.length,9);
});
test('partial scope cannot establish a complete proof frontier',()=>{
 const {packet}=build(true,false);
 const f=positiveProofFrontier(packet);
 assert.equal(f.status,'partial');
 assert.deepEqual(f.frontiers,[]);
});
