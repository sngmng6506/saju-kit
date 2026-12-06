import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternOutcomeV10} from '../../src/index.js';

// Exposed text cases and a synthetic wealth contrast, not independent labels.
// This test pins a source-shaped eligibility probe, not a runtime policy.
const cases=[
 ['chang',['신묘','신묘','계유','기미'],[2,0]],
 ['hu',['무술','임술','병자','무술'],[0,0]],
 ['shu',['정해','임자','신사','정유'],[0,0]],
 ['qian',['병오','계사','갑자','병인'],[0,0]],
 ['liu',['계유','신유','기묘','을해'],[0,0]],
 ['liang',['정미','계묘','계해','계축'],[0,0]],
 ['he',['병인','무술','임술','신축'],[0,0]],
 ['tuo',['임진','갑진','병술','무술'],[4,1]],
 ['synthetic-wealth',['정묘','신묘','계유','기미'],[1,0]]
];
const run=(ps,partial)=>analyzePatternOutcomeV10({saju:{pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:ps[i][0],branch:ps[i][1],text:ps[i]}]))},birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'});
for(const [id,ps,expected] of cases)test('source-scope transition contrast '+id,()=>{
 for(const partial of [false,true]){
  const r=run(ps,partial),m=r.efficacyReview.mechanismReview;
  assert.equal(r.integrity.status,'consistent');assert.equal(r.selectionAuthority,false);
  const actors=m.roleCapacity.occurrences;
  const visible=god=>actors.filter(a=>a.layer==='visible'&&!a.dayReference&&god.includes(a.tenGod));
  const killings=visible(['편관']),resources=visible(['정인','편인']),wealth=visible(['정재','편재']);
  const hiddenWealth=actors.filter(a=>a.layer==='hidden'&&['정재','편재'].includes(a.tenGod));
  const rows=[];
  for(const q of r.reviews.filter(q=>q.family==='food')){
   const c=m.candidates.find(c=>c.candidateId===q.candidateId);
   assert.ok(c);assert.equal(c.rolePriority.killingStrategies.status,'out-of-scope');assert.equal(c.roleFlow.mediationContexts.length,0);
   for(const w of q.rules.find(x=>x.id==='food-owl').witnesses){
    const {target:f,obstacle:i}=w.roles;
    assert.ok(q.anchorIds.includes(f));
    if(!resources.some(a=>a.id===i))continue;
    for(const k of killings){
     const edges=[[i,f,'control'],[f,k.id,'control'],[k.id,i,'generate'],[i,'visible:day','generate'],[k.id,'visible:day','control']].map(([from,to,kind])=>m.groundedSupply.actions.find(e=>e.from===from&&e.to===to&&e.kind===kind));
     if(!edges.every(Boolean))continue;
     assert.ok(edges.every(e=>e.effective===null&&e.selectionAuthority===false));
     const rescues=q.rules.find(x=>x.id==='food-wealth-rescue').witnesses.filter(a=>a.threatWitnessId===w.id);
     rows.push({candidateId:q.candidateId,foodId:f,resourceId:i,killingId:k.id,threatId:w.id,rescues:rescues.map(a=>a.id)});
    }
   }
  }
  assert.equal(rows.length,expected[Number(partial)]);
  assert.equal(new Set(rows.map(x=>JSON.stringify([x.candidateId,x.foodId,x.resourceId,x.killingId,x.threatId]))).size,rows.length);
  if(id==='chang'&&!partial){assert.equal(wealth.length,0);assert.deepEqual(hiddenWealth.map(x=>x.id),['hidden:hour:정']);assert.ok(rows.every(x=>x.rescues.length===0));assert.equal(r.reviews.length,1);}
  if(id==='tuo'&&!partial){assert.equal(wealth.length,0);assert.ok(hiddenWealth.length);assert.equal(new Set(rows.map(x=>x.candidateId)).size,2);assert.ok(m.candidates.some(c=>c.roleFlow.mediationContexts.length>0));}
  if(id==='synthetic-wealth'&&!partial){assert.deepEqual(wealth.map(x=>x.id),['visible:year']);assert.equal(rows[0].rescues.length,1);}
 }
});
