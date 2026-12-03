import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {evaluateRenMotifScenarios,bindRenMotifs} from './ren-conditional-motifs-v1.mjs';
import {reviewFormationArguments} from './formation-arguments-v1.mjs';

const ids=['C-wealth','C-officer','C-wealth-flow','J-wealth','J-officer','O-output'];
const tri=v=>typeof v==='boolean'?v:null;
const and=xs=>xs.includes(false)?false:xs.every(v=>v===true)?true:null;
const or=xs=>xs.includes(true)?true:xs.every(v=>v===false)?false:null;
function oracle(id,a){
 if(id==='C-wealth-flow')return tri(a['output-to-wealth-effective']);
 if(id==='O-output')return and(Object.values(a).map(tri));
 const role=id.endsWith('wealth')?'wealth':'officer',ind=tri(a['independent-day-support']);
 const terms=[ind===null?null:!ind,tri(a[role+'-predominant'])];
 if(id.startsWith('J'))terms.push(tri(a['residual-support-relevant']),or([tri(a['wealth-restrains-resource']),tri(a['officer-restrains-peer'])]));
 return and(terms);
}
test('exhaustive four-state motif inputs agree with independent three-valued formula evaluation',()=>{
 let n=0;
 for(const id of ids){
  const keys=Object.keys(evaluateRenMotifScenarios(id,[{id:'empty',assumptions:{}}]).scenarios[0].assumptions);
  for(let i=0;i<4**keys.length;i++){
   let k=i;const a={};
   for(const key of keys){a[key]=[true,false,null,'conflicting'][k%4];k=Math.floor(k/4);}
   const z=evaluateRenMotifScenarios(id,[{id:'scenario',assumptions:a}]).scenarios[0],v=oracle(id,a);
   assert.equal(z.conditionalStatus,v===true?'entailed-under-assumptions':v===false?'excluded-under-assumptions':'underdetermined');
   assert.equal(z.conflicts.length,Object.values(a).filter(v=>v==='conflicting').length);
   assert.equal(z.actualFormation,null);assert.equal(z.actualQuality,null);
   assert.equal(z.actualSufficiency,null);assert.equal(z.decisionAuthority,false);n++;
  }
 }
 assert.equal(n,2340);
});
test('scenario conflict is retained without source adjudication or actual decision',()=>{
 const x=evaluateRenMotifScenarios('C-wealth',[
  {id:'a',assumptions:{'independent-day-support':false,'wealth-predominant':true}},
  {id:'b',assumptions:{'independent-day-support':true,'wealth-predominant':true}}
 ]);
 assert.equal(x.conditionalDisagreement,true);assert.equal(x.sourceConflict,'not-adjudicated');
 assert.equal(x.actualFormation,null);assert.equal(x.decisionAuthority,false);
});
test('malformed assumptions and reviews are rejected',()=>{
 assert.throws(()=>evaluateRenMotifScenarios('unknown',[]),TypeError);
 assert.throws(()=>evaluateRenMotifScenarios('O-output',[{id:'x',assumptions:{bad:true}}]),TypeError);
 assert.throws(()=>evaluateRenMotifScenarios('C-wealth',[{id:'x',assumptions:{}},{id:'x',assumptions:{}}]),TypeError);
 assert.throws(()=>bindRenMotifs({}),TypeError);
});
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const intake=read('./following-intake-v1.json'),ordinary=read('../../test/fixtures/ordinary-xu-v1.json');
const controls=['XU07','XU10','XU12','XU13','XU14'].map(id=>ordinary.cases.find(c=>c.id===id));
const s='甲乙丙丁戊己庚辛壬癸',b='子丑寅卯辰巳午未申酉戌亥',ks='갑을병정무기경신임계',kb='자축인묘진사오미신유술해';
const chart=(ps,partial=false)=>({pillars:Object.fromEntries(ps.map((v,j)=>{
 const stem=ks[s.indexOf(v[0])],branch=kb[b.indexOf(v[1])];
 return [['year','month','day','hour'][j],partial&&j===3?null:{stem,branch,text:stem+branch}];
}))});
for(const c of [...intake.cases,...controls])for(const partial of [false,true]){
 test(c.id+(partial?' partial':' complete')+' binds contexts without asserting effective premises',()=>{
  const a=reviewFormationArguments({saju:chart(c.pillars,partial),birthBasis:'verified-chart'}),before=JSON.stringify(a),x=bindRenMotifs(a);
  assert.equal(JSON.stringify(a),before);assert.equal(x.status,partial?'partial':'diagnostic');assert.equal(x.reviews.length,6);
  assert.equal(x.actualFormation,null);assert.equal(x.actualQuality,null);assert.equal(x.actualForce,null);
  assert.equal(x.ordinaryOverride,false);assert.equal(x.decisionAuthority,false);
  for(const q of x.reviews){
   assert.equal(q.conditionalStatus,'underdetermined');assert.equal(q.actualSufficiency,null);
   assert.ok(Object.values(q.assumptions).every(v=>v===null));
   assert.ok(q.witnesses.satisfying&&q.witnesses.violating);
   assert.ok(q.contexts.every(c=>c.effectiveValue===null));
  }
  assert.deepEqual(x.reviews.flatMap(q=>q.contexts.filter(c=>c.binding==='unbound').map(c=>c.id)),['output-month-command']);
 });
}
test('provisional chart emits no motif reviews',()=>{
 assert.deepEqual(bindRenMotifs(reviewFormationArguments({saju:chart(intake.cases[0].pillars),birthBasis:'provisional-chart'})).reviews,[]);
});
