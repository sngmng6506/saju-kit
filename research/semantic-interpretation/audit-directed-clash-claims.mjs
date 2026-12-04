import assert from 'node:assert/strict';
import {analyzeFormationEvidence} from '../../src/core/formation-evidence.js';

// Source: Xu commentary, 論刑沖會合解法, electronic edition:
// https://www.mastervt.com/books/zipingzhenquanpingzhu/juan-1/chapter-009
// Exact occurrence bindings are our reading, not independent adjudication.
const C=p=>'branch.clash:'+p;
const P=p=>'branch.threeHarmonyCandidate:'+p;
const S=p=>'branch.sixHarmony:'+p;
const T=p=>'branch.threeHarmony:'+p;
const cases=[
 ['shao',['임오','임자','경진','갑신'],[['relief',[T('month-day-hour')],[C('year-month')]]]],
 ['yang',['정사','기유','계묘','정사'],[['disruption',[C('month-day')],[P('year-month'),P('month-hour')]]]],
 ['lu-rongting',['무오','신유','을묘','병술'],[['relief',[S('day-hour')],[C('month-day')]]]],
 ['zhou',['갑자','병자','병인','병신'],[['disruption',[C('day-hour')],[P('year-hour'),P('month-hour')]]]],
 ['zhang-ji',['임오','무신','임인','임인'],[['reactivation',[P('year-hour')],[C('month-day')]]]],
 ['zhao',['정해','을사','정유','갑진'],[['reactivation',[S('day-hour')],[C('year-month')]]]],
 ['lu-zongyu',['병자','갑오','갑술','무진'],[['conditional-relief',[P('month-day')],[C('year-month')]],['reactivation',[C('day-hour')],[C('year-month')]]]],
 ['qi',['을축','계미','갑오','갑자'],[['conditional-relief',[S('month-day')],[C('year-month')]],['reactivation',[C('day-hour')],[C('year-month')]]]],
 ['zhang-guogan',['병자','갑오','병오','경인'],[['reactivation',[P('month-hour'),P('day-hour')],[C('year-month'),C('year-day')]]]],
];
const positions=['year','month','day','hour'];
function bind(ps,claims){
 const saju={pillars:Object.fromEntries(positions.map((p,i)=>[p,ps[i]?{stem:ps[i][0],branch:ps[i][1],text:ps[i]}:null]))};
 const f=analyzeFormationEvidence({saju});
 assert.equal(f.effectsConfirmed,false);
 const forms=f.formations.filter(x=>x.layer==='branch');
 const nodes=new Map([...forms,...f.clashes].map(x=>[x.id,x]));
 return claims.map(([kind,from,to])=>{
  assert.ok(['relief','conditional-relief','disruption','reactivation'].includes(kind));
  assert.ok(from.length&&to.length&&new Set([...from,...to]).size===from.length+to.length);
  const found=from.concat(to).every(id=>nodes.has(id));
  const isClash=id=>id.startsWith('branch.clash:');
  assert.ok(kind==='disruption'?from.every(isClash)&&to.every(id=>!isClash(id)):to.every(isClash));
  if(kind==='relief'||kind==='conditional-relief')assert.ok(from.every(id=>!isClash(id)));
  const binding=!f.completeHour?'partial':!found?'missing-structural-reference':from.length===1&&to.length===1?'exact-occurrence':'ambiguous-occurrences';
  // Do not expand alternative sets to a Cartesian product of asserted edges.
  const edge=binding==='exact-occurrence'?{from:from[0],to:to[0],overlap:nodes.get(from[0]).positions.filter(p=>nodes.get(to[0]).positions.includes(p))}:null;
  return {kind,from,to,binding,edge,sourceScope:'Xu-commentary-case',effective:null,selectionAuthority:false};
 });
}
const rows=cases.map(([id,ps,claims])=>({id,claims:bind(ps,claims)}));
const all=rows.flatMap(r=>r.claims);
assert.equal(all.length,11);
assert.equal(all.filter(x=>x.binding==='exact-occurrence').length,8);
assert.equal(all.filter(x=>x.binding==='ambiguous-occurrences').length,3);
assert.ok(all.every(x=>x.effective===null&&!x.selectionAuthority));
for(const [,ps,claims] of cases)assert.ok(bind([...ps.slice(0,3),null],claims).every(x=>x.binding==='partial'&&x.edge===null));
const lu=rows.find(r=>r.id==='lu-zongyu').claims;
assert.equal(lu[0].edge.from,P('month-day'));
assert.deepEqual(lu[1].edge.overlap,[]);
const z=rows.find(r=>r.id==='zhang-ji').claims[0];
assert.deepEqual(z.edge.overlap,[]);
assert.equal(bind(cases[0][1],[['relief',[T('year-day-hour')],[C('year-month')]]])[0].binding,'missing-structural-reference');
assert.throws(()=>bind(cases[0][1],[['relief',[C('year-month')],[T('month-day-hour')]]]));
console.log(JSON.stringify(rows,null,2));
