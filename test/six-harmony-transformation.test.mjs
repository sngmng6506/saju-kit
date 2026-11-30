import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewSixHarmonyTransformation} from '../scripts/lib/six-harmony-transformation.mjs';
import {BRANCHES} from '../src/core/ganji.js';
const data=JSON.parse(readFileSync(new URL('./fixtures/transformation-source-v2.json',import.meta.url),'utf8'));
const row=id=>{
 const c=data.cases.find(c=>c.id===id),saju=chartFromText(c.pillars),before=JSON.stringify(saju),r=reviewSixHarmonyTransformation(saju);
 assert.equal(JSON.stringify(saju),before);assert.equal(r.selectionAuthority,false);
 const x=r.candidates.find(p=>p.positions.join()===c.positions.join());assert.ok(x,id);assert.equal(x.target,c.target);return x;
};
const state=(r,k)=>r.judgments[k]?.state;
const applicable=(r,id)=>r.proof.ruleResults.find(x=>x.id===id)?.status==='applicable';
test('source-specific Zi-Chou support and opposition remain distinct from disturbance',()=>{
 const a=row('xu-14'),b=row('xu-15');
 assert.equal(state(a,'transformation-context'),'supported');
 assert.equal(state(b,'transformation-context'),'opposed');
 assert.equal(state(a,'disturbance-review'),'supported');
 assert.ok(applicable(a,'xu-zi-chou-earth-support'));
 assert.ok(applicable(b,'xu-zi-chou-water-retention'));
 assert.equal(a.transformation,null);assert.equal(b.transformation,null);
});
test('Mao-Xu nontransformation source is not a universal rule or a fabricated negative proof',()=>{
 const r=row('dt-f01-branch');
 assert.equal(r.proof.status,'diagnostic');
 assert.ok(!r.proof.ruleResults.some(x=>x.id.startsWith('xu-zi-chou')));
 assert.equal(r.transformation,null);
});
test('all 144 ordered branch pairs preserve exact occurrence identity and six canonical associations',()=>{
 const pairs=new Map([['자축','earth'],['인해','wood'],['묘술','fire'],['진유','metal'],['사신','water'],['오미',null]]);
 let count=0;
 for(const a of BRANCHES)for(const b of BRANCHES){
  const p=x=>(BRANCHES.indexOf(x)%2?'을':'갑')+x;
  const chart=chartFromText([p(a),p(b),'갑자',null]);
  const r=reviewSixHarmonyTransformation(chart);
  const hit=r.candidates.filter(x=>x.positions.join()==='year,month');
  const key=pairs.has(a+b)?a+b:b+a;
  assert.equal(hit.length,pairs.has(key)?1:0,a+b);
  if(hit.length){
   count++;const x=hit[0];assert.equal(x.target,pairs.get(key));assert.equal(x.transformation,null);
   assert.equal(x.proof.status,'partial');assert.equal(x.selectionAuthority,false);
   if(key==='오미'||key==='미오'){
    assert.equal(x.targetContacts,undefined); // field is within observations
    assert.equal(x.observations.targetContacts,null);
    assert.equal(x.judgments['transformation-context'],undefined);
    assert.equal(x.targetStatus,'unspecified');
   }
  }
 }
 assert.equal(count,12);
});
test('hidden stems are preserved per occurrence; original and target roots are not conflated',()=>{
 const r=row('xu-14');
 const p=r.observations.participants;
 assert.ok(p.find(x=>x.branch==='자').hidden.some(h=>h.stem==='계'));
 assert.ok(r.observations.originalHiddenReview.some(h=>h.position==='day'&&h.stem==='계'));
 assert.ok(r.observations.targetContacts.roots.every(h=>h.element==='earth'));
 assert.equal(r.originalElementRetention,null);
});
test('positive and opposing context can coexist; repeated branch occurrences remain separate',()=>{
 const chart=chartFromText(['임자','계축','정축','무오']);
 const r=reviewSixHarmonyTransformation(chart);
 assert.equal(r.candidates.filter(c=>c.members.includes('자')&&c.members.includes('축')).length,2);
 for(const c of r.candidates.filter(c=>c.members.includes('자')&&c.members.includes('축'))){
  assert.equal(state(c,'transformation-context'),'conflicting');assert.equal(c.effectiveView,null);
  assert.ok(c.observations.directClashes.some(x=>x.positions.includes('year')&&x.positions.includes('hour')));
  assert.equal(state(c,'joint-formation-review'),'supported');
 }
});
test('missing hour and caller assertions do not authorize conversion',()=>{
 const c=chartFromText(['임자','계축','병오',null]);
 const r=reviewSixHarmonyTransformation({...c,transformation:'confirmed',selectionAuthority:true});
 assert.equal(r.status,'partial');assert.equal(r.effectiveView,null);
 assert.ok(r.candidates.every(x=>x.transformation===null&&x.selectionAuthority===false));
});
