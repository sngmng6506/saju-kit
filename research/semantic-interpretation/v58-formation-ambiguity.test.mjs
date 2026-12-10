import test from 'node:test';
import assert from 'node:assert/strict';
import {countFormationCompletions,diagnoseFormationAmbiguity} from './v58-formation-ambiguity.mjs';
import {evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
function formula(s,t,r){
 const supports=Array.from({length:s},(_,i)=>'s'+i),threats=Array.from({length:t},(_,i)=>({threatId:'t'+i,rescueIds:Array.from({length:r},(_,j)=>'r'+i+'-'+j)}));
 return {candidateId:'test',supports,threats,variables:[...supports,...threats.flatMap(x=>[x.threatId,...x.rescueIds])],actualFormation:null};
}
function brute(f,a,complete){
 const free=f.variables.filter(id=>a.get(id)==null),counts={satisfied:0,blocked:0,unresolved:0};
 for(let m=0;m<2**free.length;m++){const e=evaluateConditionalFormation(f,new Map([...a,...free.map((id,i)=>[id,Boolean(m&(1<<i))])]),complete);counts[e.modeled===true?'satisfied':e.modeled===false?'blocked':'unresolved']++;}
 return {unknown:free.length,total:String(2**free.length),...Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,String(v)]))};
}
test('exact completion partition equals exhaustive native evaluation including no support and partial scope',()=>{
 let cases=0;
 for(let s=0;s<=3;s++)for(let t=0;t<=2;t++)for(let r=0;r<=2;r++){
 const f=formula(s,t,r);
 for(let seed=0;seed<16;seed++)for(const complete of [true,false]){
 const a=new Map(f.variables.flatMap((id,i)=>(seed+i*7)%4===0?[[id,true]]:(seed+i*7)%4===1?[[id,false]]:[]));
 assert.deepEqual(countFormationCompletions(f,a,complete),brute(f,a,complete));cases++;
 }
 }
 assert.equal(cases,1152);console.log('V58_COMPLETION_ENUMERATION '+JSON.stringify({cases}));
});
test('single-query distinctions and exact pivotal pairs',()=>{
 const f=formula(1,1,1),q=diagnoseFormationAmbiguity(f,new Map());
 assert.deepEqual(q.counts,{unknown:3,total:'8',satisfied:'3',blocked:'5',unresolved:'0'});
 assert.equal(q.category,'two-sided-model-ambiguity');
 const s=q.routes.find(x=>x.routeId==='s0');assert.equal(s.pivotalPairs,'3');assert.equal(s.onePolarityDecisive,true);assert.equal(s.bothPolaritiesDecisive,false);
 const b=diagnoseFormationAmbiguity(formula(1,0,0),new Map());assert.equal(b.routes[0].bothPolaritiesDecisive,true);
 const m=diagnoseFormationAmbiguity(formula(0,1,0),new Map());assert.equal(m.category,'missing-support-with-possible-block');assert.equal(m.counts.satisfied,'0');assert.equal(m.routes[0].bothPolaritiesDecisive,false);
 assert.equal(diagnoseFormationAmbiguity(formula(0,0,0),new Map()).category,'missing-support-no-modeled-block');
 assert.equal(diagnoseFormationAmbiguity(f,new Map(),false).category,'scope-incomplete');
 assert.equal(diagnoseFormationAmbiguity(f,new Map([['s0',false]])).category,'modeled-blocked');
 assert.equal(diagnoseFormationAmbiguity(f,new Map([['s0',true],['t0',false]])).category,'modeled-satisfied');
});
test('BigInt counts remain exact beyond numeric range; unobserved is never false',()=>{
 const f=formula(120,0,0),x=countFormationCompletions(f,new Map());assert.equal(x.total,(1n<<120n).toString());assert.equal(x.blocked,'1');assert.equal(x.satisfied,((1n<<120n)-1n).toString());
 assert.equal(countFormationCompletions(formula(1,0,0),new Map([['s0',null]])).unknown,1);
 assert.throws(()=>countFormationCompletions(f,new Map([['not-a-route',true]])));
});
