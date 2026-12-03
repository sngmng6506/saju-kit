import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const packet=JSON.parse(readFileSync(new URL('./useful-element-conditional-countermodels-v1.json',import.meta.url),'utf8'));
// A fixed hypothetical world, not the existence of a realizable natal
// intervention. No unknown effective predicate is filled from observations.
function satisfied(model,o,w){
 switch(model){
  case 'supply': return w.P&&(!w.N||(w.R&&((w.A&&!w.D)||(o.eligibleOther&&w.B))));
  case 'shared': return w.P&&(!w.N||w.M);
  case 'context': return w.P&&w.M&&(!w.X||o.sameContext);
  case 'remedy': return w.P&&(!w.T||(o.boundMatch&&w.E)||w.O);
  default: throw Error('unknown countermodel');
 }
}
function replay(c){
 const vars=packet.models[c.model].variables;
 assert.ok(Object.keys(c.assume).every(k=>vars.includes(k)&&typeof c.assume[k]==='boolean'));
 const free=vars.filter(k=>!Object.hasOwn(c.assume,k));
 const worlds=[];
 for(let i=0;i<2**free.length;i++){
  const w={...c.assume};free.forEach((k,j)=>w[k]=Boolean(i&(1<<j)));
  worlds.push({w,result:satisfied(c.model,c.observed,w)});
 }
 const yes=worlds.filter(w=>w.result),no=worlds.filter(w=>!w.result);
 return {worlds:worlds.length,satisfied:yes.length,unsatisfied:no.length,
  status:yes.length&&no.length?'underdetermined':yes.length?'entailed-under-assumptions':'excluded-under-assumptions',
  witnesses:{satisfied:yes[0]?.w??null,unsatisfied:no[0]?.w??null}};
}
const totals={cases:0,worlds:0,satisfied:0,unsatisfied:0,statuses:{},models:{}};
const results=new Map();
for(const c of packet.cases)test(c.id+' '+c.model+' frozen countermodel',()=>{
 const before=JSON.stringify(c),r=replay(c);
 assert.equal(JSON.stringify(c),before);
 assert.equal(r.worlds,c.expected.worlds);assert.equal(r.satisfied,c.expected.satisfied);
 assert.equal(r.worlds,r.satisfied+r.unsatisfied);
 for(const [kind,w] of Object.entries(r.witnesses)){
  if(!w)continue;
  assert.ok(Object.entries(c.assume).every(([k,v])=>w[k]===v));
  assert.equal(satisfied(c.model,c.observed,w),kind==='satisfied');
 }
 totals.cases++;totals.worlds+=r.worlds;totals.satisfied+=r.satisfied;totals.unsatisfied+=r.unsatisfied;
 totals.statuses[r.status]=(totals.statuses[r.status]??0)+1;
 totals.models[c.model]=(totals.models[c.model]??0)+1;
 results.set(c.id,r);
});
test('observation twins retain both outcomes and explicitly stipulated distinctions',()=>{
 const row=id=>results.get(id);
 // Same exact alternate actor, different effective adequacy.
 assert.equal(row('S3').status,'underdetermined');
 assert.equal(row('S3').witnesses.satisfied.B,true);
 assert.equal(row('S3').witnesses.unsatisfied.B,false);
 assert.equal(row('S4').status,'excluded-under-assumptions');
 // Even sufficient replacement of this one requirement does not prove
 // all remaining requirements of a multi-stem group are satisfied.
 assert.equal(row('S5').status,'entailed-under-assumptions');
 assert.equal(row('S6').status,'excluded-under-assumptions');
 // Shared identity alone imposes no effect implication.
 assert.equal(row('A1').satisfied,row('A2').satisfied);
 assert.equal(row('A3').witnesses.satisfied.M,true);
 assert.equal(row('A3').witnesses.unsatisfied.M,false);
 // Distinct witness scope does not establish exclusivity.
 assert.equal(row('C3').witnesses.satisfied.X,false);
 assert.equal(row('C3').witnesses.unsatisfied.X,true);
 // A remedy attached to another threat cannot discharge this bound
 // requirement; an independently stipulated other remedy can.
 assert.equal(row('R3').status,'underdetermined');
 assert.equal(row('R4').status,'excluded-under-assumptions');
 assert.equal(row('R5').status,'entailed-under-assumptions');
});
test.after(()=>console.log('D5_COUNTERMODEL_TOTALS '+JSON.stringify(totals)));
