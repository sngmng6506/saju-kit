import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewFormationDecisionFrontier} from '../../src/features/pattern/formation-decision-frontier.js';
import {evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
const f={candidateId:'c',supports:['s','t'],threats:[{threatId:'d',rescueIds:['r']}],variables:['s','t','d','r'],actualFormation:null};
const obj=(id,clauses)=>({id,clauses,reference:{}}),l=(routeId,effective=true)=>({routeId,effective});
test('exact counts and minimum guaranteed depth through two adaptive queries match exhaustive worlds',()=>{
 let cases=0;
 const layouts=[[],[obj('p',[[[l('s')]]])],[obj('c',[[[l('d',false)],[l('r',false)]]])],[obj('p',[[[l('s')]]]),obj('c',[[[l('s',false)]]])]];
 for(const formula of [f,{...f,supports:[],variables:['d','r']}])for(const os of formula.supports.length?layouts:[[]])for(let seed=0;seed<3**formula.variables.length;seed++){
 const a=new Map();let z=seed;for(const id of formula.variables){const v=z%3;z=Math.floor(z/3);if(v)a.set(id,v===1);}
 const free=formula.variables.filter(id=>!a.has(id)),worlds=[];
 for(let i=0;i<2**free.length;i++){const w=new Map([...a,...free.map((id,j)=>[id,Boolean(i&(1<<j))])]),e=evaluateConditionalFormation(formula,w,true),s=os.every(o=>o.clauses.every(c=>c.some(t=>t.every(l=>w.get(l.routeId)===l.effective))));worlds.push({w,state:e.modeled===null?'formationUnmodeled':e.modeled===false?'formationBlocked':s?'jointSatisfied':'formationWithoutObjectives'});}
 const counts=ws=>({total:String(ws.length),...Object.fromEntries(['jointSatisfied','formationWithoutObjectives','formationBlocked','formationUnmodeled'].map(k=>[k,String(ws.filter(w=>w.state===k).length)]))});
 const decision=ws=>ws.every(w=>w.state==='jointSatisfied')||ws.every(w=>w.state==='formationBlocked'||w.state==='formationWithoutObjectives');
 const depth=(ws,ids,k)=>decision(ws)?true:k>0&&ids.some(id=>[true,false].every(v=>depth(ws.filter(w=>w.w.get(id)===v),ids.filter(x=>x!==id),k-1)));
 const q=reviewFormationDecisionFrontier(formula,os,a);assert.deepEqual(q.root.counts,counts(worlds));assert.equal(q.complete,true);
 const expected=[0,1,2].find(k=>depth(worlds,free,k))??null;assert.equal(q.minimumGuaranteedQueries,expected);
 for(const x of q.queries){assert.deepEqual(x.ifEffective.counts,counts(worlds.filter(w=>w.w.get(x.routeId))));assert.deepEqual(x.ifIneffective.counts,counts(worlds.filter(w=>!w.w.get(x.routeId))));}
 cases++;
 }assert.equal(cases,333);
});
test('two adaptive queries, no-support worlds, and incomplete search stay distinct',()=>{
 const s={candidateId:'c',supports:['s','t'],threats:[],variables:['s','t']};
 const x=reviewFormationDecisionFrontier(s);assert.equal(x.resolution,'two-adaptive-queries');assert.equal(x.minimumGuaranteedQueries,2);assert.ok(x.queries.every(q=>q.secondStep.guaranteesDecision));
 const y=reviewFormationDecisionFrontier(f);assert.equal(y.resolution,'more-than-two');
 const m=reviewFormationDecisionFrontier({candidateId:'c',supports:[],threats:[{threatId:'d',rescueIds:[]}],variables:['d']});assert.equal(m.resolution,'unmodeled-worlds');assert.equal(m.queries[0].ifEffective.state,'joint-excluded');assert.equal(m.queries[0].ifIneffective.state,'unmodeled');assert.equal(m.minimumGuaranteedQueries,null);
 const b=reviewFormationDecisionFrontier(s,[],new Map(),{maxStates:1});assert.equal(b.resolution,'budget-exceeded');assert.equal(b.complete,false);assert.equal(b.minimumGuaranteedQueries,null);assert.ok(b.queries.every(q=>q.ifEffective===null&&q.ifIneffective===null));
 const c=reviewFormationDecisionFrontier(s,[obj('p',[[[l('s',false)]],[[l('t',false)]]])]);assert.equal(c.resolution,'already-decided');assert.equal(c.root.counts.formationWithoutObjectives,'3');assert.equal(c.root.counts.formationBlocked,'1');
});
