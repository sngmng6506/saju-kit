import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewSymbolicResourceSufficiency as symbolic} from './symbolic-resource-sufficiency.mjs';
import {reviewResourceSufficiency as numeric} from './resource-sufficiency-envelope.mjs';
const sign=(id,sign)=>({id,sign}),route=(from,to,available=true)=>({from,to,available});
const run=(supplies,demands,routes)=>symbolic({supplies,demands,routes});
const all='feasible-in-all-modeled-scenarios',none='infeasible-in-all-modeled-scenarios',mixed='scenario-dependent';
test('a known positive source and demand do not identify magnitude sufficiency',()=>{
 const r=run([sign('s','positive')],[sign('d','positive')],[route('s','d')]);
 assert.equal(r.classification,mixed);
 assert.deepEqual(r.knownTopology.obligations,[{supplyIds:['s'],demandIds:['d'],relation:'sum-supply-gte-sum-demand'}]);
 assert.equal(r.actualForce,null);assert.equal(r.actualSufficiency,null);assert.equal(r.decisionAuthority,false);
});
test('unreachable positive demand is impossible; optional demand is not forced positive',()=>{
 const s=[sign('s','zero')],p=[route('s','d')];
 const r=run(s,[sign('d','positive')],p);assert.equal(r.classification,none);assert.deepEqual(r.certificate.demandIds,['d']);
 assert.equal(run(s,[sign('d','unknown')],p).classification,mixed);
 assert.equal(run(s,[sign('d','zero')],p).classification,all);
 assert.equal(run([sign('s','unknown')],[sign('d','positive')],[route('s','d',null)]).classification,mixed);
});
test('shared source is counted once and equal-neighborhood obligations collapse',()=>{
 const r=run([sign('s','positive')],[sign('a','positive'),sign('b','positive')],[route('s','a'),route('s','b')]);
 assert.deepEqual(r.knownTopology.obligations,[{supplyIds:['s'],demandIds:['a','b'],relation:'sum-supply-gte-sum-demand'}]);
 assert.equal(r.classification,mixed);
});
test('known and possible route conditions differ without inventing access',()=>{
 const r=run([sign('s','positive')],[sign('a','positive'),sign('b','positive')],[route('s','a'),route('s','b',null)]);
 assert.ok(r.knownTopology.obligations.some(o=>!o.supplyIds.length&&o.demandIds.includes('b')));
 assert.deepEqual(r.possibleTopology.obligations,[{supplyIds:['s'],demandIds:['a','b'],relation:'sum-supply-gte-sum-demand'}]);
 assert.equal(r.classification,mixed);
});
test('zero terms omitted and input permutation preserves symbolic obligations',()=>{
 const s=[sign('a','unknown'),sign('b','positive'),sign('z','zero')],d=[sign('x','positive'),sign('y','unknown'),sign('z','zero')],p=[route('a','x'),route('b','y',null),route('z','x'),route('a','z')];
 const a=run(s,d,p),b=run([...s].reverse(),[...d].reverse(),[...p].reverse());assert.deepEqual(a,b);
 assert.ok([...a.knownTopology.obligations,...a.possibleTopology.obligations].every(o=>!o.supplyIds.includes('z')&&!o.demandIds.includes('z')));
});
test('invalid signs, routes, identities and model budget fail closed',()=>{
 for(const input of [{supplies:[{id:'s'}],demands:[],routes:[]},{supplies:[sign('s','positive'),sign('s','unknown')],demands:[],routes:[]},{supplies:[],demands:[sign('d','positive')],routes:[route('x','d')]},{supplies:[sign('s','positive')],demands:[sign('d','positive')],routes:[route('s','d'),route('s','d',null)]}])assert.equal(symbolic(input).status,'invalid-input');
 const r=run([],Array.from({length:13},(_,i)=>sign('d'+i,'unknown')),[]);assert.equal(r.status,'unavailable');assert.equal(r.classification,'unresolved');
});
// Compare the compact symbolic Hall conditions against fixed-magnitude
// endpoint max-flow over every 2x2 route gate assignment and small values.
test('symbolic Hall condition parity across 6561 fixed-magnitude route-gate cases',()=>{
 const ss=['a','b'],ds=['x','y'],gates=[false,null,true];let cases=0;
 const holds=(obs,s,d)=>obs.every(o=>o.supplyIds.reduce((n,id)=>n+s[id],0)>=o.demandIds.reduce((n,id)=>n+d[id],0));
 for(let mask=0;mask<81;mask++){
  const routes=ss.flatMap((s,i)=>ds.map((d,j)=>route(s,d,gates[Math.floor(mask/3**(i*2+j))%3])));
  const r=run(ss.map(id=>sign(id,'unknown')),ds.map(id=>sign(id,'unknown')),routes);
  for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let x=0;x<=2;x++)for(let y=0;y<=2;y++){
   const s={a,b},d={x,y},fixed=o=>Object.entries(o).map(([id,v])=>({id,min:v,max:v}));
   const n=numeric({supplies:fixed(s),demands:fixed(d),routes});
   assert.equal(holds(r.knownTopology.obligations,s,d),n.adverse.feasible);
   assert.equal(holds(r.possibleTopology.obligations,s,d),n.optimistic.feasible);cases++;
  }
 }
 assert.equal(cases,6561);console.log('SYMBOLIC_HALL_ORACLE '+JSON.stringify({cases,comparisons:cases*2}));
});
// Representatives 0,1,3 suffice to witness both extremes in this 1x2
// domain: one supply of 3 can meet two unit demands, while one demand
// of 3 can exceed a unit supply. Brute force all gates independently.
test('sign-only classification parity on 243 one-supply two-demand domains',()=>{
 const signs=['zero','positive','unknown'],gates=[false,null,true],vals={zero:[0],positive:[1,3],unknown:[0,1,3]};let cases=0;
 for(const s of signs)for(const a of signs)for(const b of signs)for(const p of gates)for(const q of gates){
  const r=run([sign('s',s)],[sign('a',a),sign('b',b)],[route('s','a',p),route('s','b',q)]);
  const outcomes=new Set();
  for(const S of vals[s])for(const A of vals[a])for(const B of vals[b])for(const P of p===null?[false,true]:[p])for(const Q of q===null?[false,true]:[q])outcomes.add((P||A===0)&&(Q||B===0)&&S>=A+B);
  assert.equal(r.classification,outcomes.size===2?mixed:outcomes.has(true)?all:none);cases++;
 }
 assert.equal(cases,243);console.log('SYMBOLIC_SIGN_ORACLE '+JSON.stringify({cases}));
});
