import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewResourceSufficiency as review} from './resource-sufficiency-envelope.mjs';
const fixed=(id,n)=>({id,min:n,max:n});
const route=(from,to,available=true)=>({from,to,available});
const run=(supplies,demands,routes)=>review({supplies,demands,routes});
const all='feasible-in-all-modeled-scenarios',none='infeasible-in-all-modeled-scenarios',mixed='scenario-dependent';
test('one shared supply can satisfy each demand alone but not both',()=>{
 const supplies=[fixed('root',1)],a=fixed('a',1),b=fixed('b',1);
 assert.equal(run(supplies,[a],[route('root','a')]).classification,all);
 assert.equal(run(supplies,[b],[route('root','b')]).classification,all);
 const r=run(supplies,[a,b],[route('root','a'),route('root','b')]);
 assert.equal(r.classification,none);
 assert.deepEqual(r.optimistic.deficiency,{demandIds:['a','b'],supplyIds:['root'],required:2,capacity:1,shortfall:1});
 assert.equal(r.actualSufficiency,null);
});
test('total supply alone is insufficient when accessible routes are restricted',()=>{
 const r=run([fixed('a',1),fixed('b',5)],[fixed('x',2),fixed('y',1)],[route('a','x'),route('b','y')]);
 assert.equal(r.classification,none);assert.equal(r.optimistic.deficiency.shortfall,1);assert.deepEqual(r.optimistic.deficiency.demandIds,['x']);
});
test('augmenting paths reroute a first allocation rather than greedily reject',()=>{
 const r=run([fixed('a',1),fixed('b',1)],[fixed('x',1),fixed('y',1)],[route('a','x'),route('a','y'),route('b','x')]);
 assert.equal(r.classification,all);assert.deepEqual(r.adverse.allocation,[{from:'a',to:'y',amount:1},{from:'b',to:'x',amount:1}]);
});
test('interval extremes and unknown access retain scenario dependence',()=>{
 const r=run([{id:'s',min:0,max:2}],[{id:'d',min:1,max:2}],[route('s','d',null)]);
 assert.equal(r.classification,mixed);assert.equal(r.adverse.feasible,false);assert.equal(r.optimistic.feasible,true);
 assert.equal(run([fixed('s',2)],[fixed('d',1)],[route('s','d',false)]).classification,none);
});
test('missing bounds do not invent capacities; duplicate physical routes rejected',()=>{
 assert.equal(run([{id:'s',min:null,max:null}],[fixed('d',1)],[route('s','d')]).status,'unavailable');
 assert.equal(run([fixed('s',1),fixed('s',1)],[fixed('d',1)],[route('s','d')]).status,'invalid-input');
 assert.equal(run([fixed('s',1)],[fixed('d',1)],[route('s','d'),route('s','d')]).status,'invalid-input');
 assert.equal(run([fixed('s',1)],[fixed('d',1)],[route('x','d')]).status,'invalid-input');
 assert.equal(run([{id:'s',min:2,max:1}],[],[]).status,'invalid-input');
 assert.equal(run([fixed('s',Number.MAX_SAFE_INTEGER),fixed('t',1)],[],[]).status,'unavailable');
});
test('no demand is vacuously feasible only in the assumed allocation model',()=>{
 const r=run([],[],[]);assert.equal(r.classification,all);assert.equal(r.actualForce,null);assert.equal(r.decisionAuthority,false);
 assert.equal(run([],[fixed('d',1)],[]).classification,none);
});
// Independent exhaustive oracle for two supplies and two demands.
// Each possible integer edge allocation is enumerated, no max-flow reuse.
function brute(s,d,mask){
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++)for(let e=0;e<=2;e++){
  const v=[a,b,c,e];if(v.some((x,i)=>x>0&&!(mask&(1<<i))))continue;
  if(a+b<=s[0]&&c+e<=s[1]&&a+c===d[0]&&b+e===d[1])return true;
 }return false;
}
test('exhaustive 2x2 integral allocation parity and deficiency certificates',()=>{
 let cases=0;
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let x=0;x<=2;x++)for(let y=0;y<=2;y++)for(let mask=0;mask<16;mask++){
  const routes=['a','b'].flatMap((s,i)=>['x','y'].map((d,j)=>route(s,d,Boolean(mask&(1<<(i*2+j))))));
  const r=run([fixed('a',a),fixed('b',b)],[fixed('x',x),fixed('y',y)],routes),expected=brute([a,b],[x,y],mask);
  assert.equal(r.adverse.feasible,expected);assert.equal(r.optimistic.feasible,expected);
  for(const z of [r.adverse,r.optimistic]){
   assert.equal(z.allocation.reduce((n,p)=>n+p.amount,0),z.served);
   for(const s of z.supplies)assert.ok(z.allocation.filter(p=>p.from===s.id).reduce((n,p)=>n+p.amount,0)<=s.capacity);
   for(const d of z.demands)assert.ok(z.allocation.filter(p=>p.to===d.id).reduce((n,p)=>n+p.amount,0)<=d.required);
   if(!expected)assert.equal(z.deficiency.shortfall,z.required-z.served);
  }cases++;
 }
 assert.equal(cases,1296);console.log('RESOURCE_FIXED_ORACLE '+JSON.stringify({cases}));
});
test('interval endpoint classifier matches all finite interior completions on 1x2 model',()=>{
 const bounds=[[0,0],[0,1],[0,2],[1,1],[1,2],[2,2]];
 let cases=0;
 for(const s of bounds)for(const a of bounds)for(const b of bounds)for(const p of [false,null,true])for(const q of [false,null,true]){
  const r=run([{id:'s',min:s[0],max:s[1]}],[{id:'a',min:a[0],max:a[1]},{id:'b',min:b[0],max:b[1]}],[route('s','a',p),route('s','b',q)]);
  const possibilities=new Set();
  for(let S=s[0];S<=s[1];S++)for(let A=a[0];A<=a[1];A++)for(let B=b[0];B<=b[1];B++)
   for(const P of p===null?[false,true]:[p])for(const Q of q===null?[false,true]:[q])
    possibilities.add((P||A===0)&&(Q||B===0)&&S>=A+B);
  assert.equal(r.classification,possibilities.size===2?mixed:possibilities.has(true)?all:none);cases++;
 }
 assert.equal(cases,1944);console.log('RESOURCE_INTERVAL_ORACLE '+JSON.stringify({cases}));
});
