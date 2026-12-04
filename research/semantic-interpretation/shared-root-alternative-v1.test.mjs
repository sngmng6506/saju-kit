import test from 'node:test';
import assert from 'node:assert/strict';
import {compileReplenishmentNetwork} from '../../src/features/pattern/outcome-replenishment-network.js';
import {compileIndependentSupply} from '../../src/features/pattern/outcome-independent-supply.js';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
const key=(...x)=>JSON.stringify(x);
const nodes=[{id:'a',rootIds:['r']},{id:'b',rootIds:['r']},{id:'c',rootIds:['s']}];
const links=[{id:'ba',from:'b',to:'a',kind:'peer'},{id:'ca',from:'c',to:'a',kind:'generate'},{id:'ab',from:'a',to:'b',kind:'peer'}];
function review(assumptions,completeHour=true){
 const base=compileReplenishmentNetwork({completeHour,nodes,links,targets:['a']});
 const i=compileIndependentSupply({packet:base.packet,nodes,targetId:'a'});
 assert.equal(i.status,'diagnostic');
 const packet={...base.packet,propositions:[...base.packet.propositions,...i.propositions],rules:[...base.packet.rules,...i.rules],
 evidence:assumptions.map((propositionId,n)=>({id:'assumption:'+n,propositionId,sign:'for',refs:[{owner:'research-assumption',id:propositionId,field:'value'}],applicability:'complete-only'}))};
 const result=evaluateArguments(packet);
 assert.equal(result.status,completeHour?'diagnostic':'partial');
 assert.equal(result.effective,null);
 return {state:result.judgments.find(j=>j.id===i.propositionId).state,independent:i};
}
const r=key('slot-retained','r'),s=key('slot-retained','s'),ar=key('root-access','a','r'),br=key('root-access','b','r'),cs=key('root-access','c','s'),ba=key('supply-operation','ba'),ca=key('supply-operation','ca'),ab=key('supply-operation','ab');
test('another actor may provide a basis through the same retained root without recipient direct access',()=>{
 const q=review([r,br,ba]);
 assert.equal(q.state,'supported');
 assert.equal(q.independent.seedIds.find(x=>x.nodeId==='b').sharedWithRecipient,true);
});
test('shared root retention not established: actor substitution alone cannot establish basis',()=>{
 assert.equal(review([br,ba]).state,'unresolved');
});
test('separate retained root provides an alternative under explicit access and operation assumptions',()=>{
 const q=review([s,cs,ca]);
 assert.equal(q.state,'supported');
 assert.equal(q.independent.seedIds.find(x=>x.nodeId==='c').sharedWithRecipient,false);
});
test('recipient cannot bootstrap incoming basis via a cycle',()=>{
 assert.equal(review([r,ar,ab,ba]).state,'unresolved');
});
test('partial scope does not grant a conditional replenishment proof',()=>{
 assert.equal(review([s,cs,ca],false).state,'unresolved');
});
