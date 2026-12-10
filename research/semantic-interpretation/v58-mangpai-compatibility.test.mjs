import test from 'node:test';
import assert from 'node:assert/strict';
import {countWorkCoverage,reviewMangpaiFormation} from '../../src/features/pattern/formation-mangpai-compatibility.js';
import {evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
const f={candidateId:'c',supports:['s','t'],threats:[{threatId:'d',rescueIds:['r']}],variables:['s','t','d','r'],actualFormation:null};
test('work edge coverage inclusion-exclusion equals exhaustive counts including shared and empty groups',()=>{
 let cases=0;
 for(const groups of [[['s']],[['s','t'],['t','r']],[[],['s']],[['d'],['d']],[['s','d'],['t','r'],['s'],['r']]])for(let seed=0;seed<81;seed++){
 const a=new Map();let z=seed;for(const id of f.variables){const v=z%3;z=Math.floor(z/3);if(v)a.set(id,v===1);}
 const result=countWorkCoverage(f,groups,a),free=f.variables.filter(id=>!a.has(id)),n={total:0,satisfied:0,blocked:0,unresolved:0};
 for(let i=0;i<2**free.length;i++){const w=new Map([...a,...free.map((id,j)=>[id,Boolean(i&(1<<j))])]);if(!groups.every(g=>g.some(id=>w.get(id))))continue;const e=evaluateConditionalFormation(f,w,true);n.total++;n[e.modeled===true?'satisfied':e.modeled===false?'blocked':'unresolved']++;}
 assert.deepEqual(result.covered,Object.fromEntries(Object.entries(n).map(([k,v])=>[k,String(v)])));cases++;
 }assert.equal(cases,405);
});
test('exact directional coverage and role contradiction remain separate',()=>{
 const e=(id,from,to,kind)=>({id,from,to,kind}),a=e('a','x','y','generate'),b=e('b','y','z','control'),rev=e('rev','y','x','generate');
 const w=(id,edgeIds,role)=>({id,templateId:id,screen:'native-screen-met',assignments:[{actorId:'y',role}],orientationOptions:['forward'],edgeIds});
 const work={foundation:{edges:[a,b,rev]},candidates:[w('one',['a'],'body'),w('two',['a','b'],'use'),w('reverse',['rev'],'body'),w('contact',[],'body')]};
 const candidate={routes:[{id:'s',kind:'support',grounded:true},{id:'r',kind:'rescue',grounded:true}]};
 const fp=(routeId,e)=>({routeId,edges:[{id:e.id,fromActorId:e.from,toActorId:e.to,kind:e.kind}]});
 const q=reviewMangpaiFormation(f,candidate,{footprints:[fp('s',a),fp('r',b)]},work);
 assert.equal(q.rows.length,2);assert.deepEqual(q.omitted,{contactOnly:1,noExactEdge:1});assert.equal(q.conflicts.length,1);assert.equal(q.conflicts[0].roleModelCompatible,false);assert.equal(q.conflicts[0].edgeCoverageAndFormationPossible,true);assert.equal(q.actualWork,null);
});
