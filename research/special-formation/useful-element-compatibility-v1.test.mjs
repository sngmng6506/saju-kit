import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {analyzeUsefulElementCompatibility,compareContactContext} from './useful-element-compatibility-v1.mjs';

const contact={candidateId:'c',ruleId:'r',witnessId:'w',scope:'anchor-alternative',anchorId:'a',from:'x',to:'y',edgeKind:'control'};
const link={candidateId:'c',ruleId:'r',witnessId:'w',scope:'anchor-alternative',bindingKey:JSON.stringify(['a','t','basis','x','y','control'])};
test('witness context keeps anchor and edge scope separate from exact binding or joint feasibility',()=>{
 assert.equal(compareContactContext(contact,link),'same-anchor-edge-context');
 assert.equal(compareContactContext(contact,{...link,bindingKey:JSON.stringify(['a','t2','basis2','x','y','control'])}),'same-anchor-edge-context');
 assert.equal(compareContactContext(contact,{...link,bindingKey:JSON.stringify(['a','t','basis','x','z','control'])}),'different-alternative-context');
 assert.equal(compareContactContext(contact,{...link,bindingKey:JSON.stringify(['b','t','basis','x','y','control'])}),'different-alternative-context');
 assert.equal(compareContactContext(contact,{...link,scope:'mandatory'}),'mandatory-and-alternative-context');
 assert.equal(compareContactContext({...contact,scope:'mandatory'},{...link,scope:'mandatory'}),'same-mandatory-witness');
 assert.equal(compareContactContext(contact,{...link,witnessId:'w2'}),'separate-witness-context');
 assert.equal(compareContactContext(contact,{...link,candidateId:'c2'}),'separate-witness-context');
 assert.throws(()=>compareContactContext({...contact,scope:'unknown'},link),/invalid witness scope/);
});
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const corpus=new Map();
for(const file of ['./following-intake-v1.json','./cross-author-following-intake-v1.json','./ordinary-strength-contrast-intake-v1.json'])for(const c of read(file).cases)corpus.set(c.pillars.join(' '),c.pillars);
const totals={complete:0,partial:0,links:0,mediation:0,remedy:0,exactClimateRefs:0,linksWithClimate:0,supply:0,supplyStates:{},supplyScopes:{},joins:0,joinContexts:{},chartsWithLinks:0,chartsWithSupply:0,chartsWithJoins:0};
const inc=(m,k)=>m[k]=(m[k]??0)+1;
for(const [k,ps] of corpus)for(const partial of [false,true]){
 test(k+(partial?' partial':' complete'),()=>{
  const saju=chartFromReference(ps);if(partial)saju.pillars.hour=null;
  const input={saju,birthBasis:'verified-chart'},before=JSON.stringify(input);
  const {synthesis:s,objectiveReview:o,compatibilityReview:r}=analyzeUsefulElementCompatibility(input);
  assert.equal(JSON.stringify(input),before);assert.equal(r.status,partial?'partial':'diagnostic');
  assert.equal(r.decisionAuthority,false);
  for(const k of ['compatibilityConfirmed','antagonismConfirmed','usefulElement','favorableElements','unfavorableElements','methodOrder'])assert.equal(r[k],null);
  const objs=new Map(o.objectives.map(x=>[x.id,x])),contacts=new Map(o.contacts.map(x=>[x.id,x])),links=new Map(r.links.map(x=>[x.id,x]));
  assert.equal(links.size,r.links.length);
  for(const l of r.links){
   assert.equal(l.effective,null);assert.equal(l.compatibilityConfirmed,null);
   assert.equal(objs.get(l.objectiveId).method,l.method);
   assert.equal(objs.get(l.patternObjectiveId).sourceRef.candidateId,l.witness.candidateId);
   assert.deepEqual(l.actorIds,[...new Set(Object.values(l.witness.literalBindings))].sort());
   for(const ref of l.exactClimateActorRefs){
    const g=objs.get(ref.climateObjectiveId);assert.equal(g.method,'climate');
    assert.equal(g.sourceRef.alternative,ref.alternative);assert.ok(l.actorIds.includes(ref.actorId));
    assert.ok(g.observations.requiredStems.some(x=>x.stem===ref.stem&&x.exactVisibleIds.includes(ref.actorId)));
   }
   if(l.method==='mediation')assert.equal(l.damageWitness,null);
   else{
    const m=s.supplementaryMethods.remedy.motifs.find(x=>x.id===objs.get(l.objectiveId).sourceRef.motifId);
    const raw=m.remedies[l.pathId].rescueLinks.find(x=>x.candidateId===l.witness.candidateId&&x.ruleId===l.witness.ruleId&&x.witnessId===l.witness.witnessId&&x.bindingKey===l.witness.bindingKey&&JSON.stringify(x.literalBindings)===JSON.stringify(l.witness.literalBindings));
    assert.ok(raw);assert.equal(l.damageWitness.ruleId,raw.threatRuleId);assert.equal(l.damageWitness.witnessId,raw.threatWitnessId);
    assert.equal(l.damageWitness.literalBindings[m.threat.nodeId],l.witness.literalBindings[m.threat.nodeId]);
    assert.ok(!l.damageWitness.bindingKey||!l.witness.bindingKey||l.damageWitness.bindingKey===l.witness.bindingKey);
   }
   totals[l.method]++;totals.exactClimateRefs+=l.exactClimateActorRefs.length;if(l.exactClimateActorRefs.length)totals.linksWithClimate++;
  }
  assert.equal(new Set(r.supplyReviews.map(x=>x.id)).size,r.supplyReviews.length);
  assert.equal(r.supplyReviews.length,o.contacts.reduce((n,c)=>n+c.climateObjectiveIds.length,0));
  for(const a of r.supplyReviews){
   const c=contacts.get(a.contactId),g=objs.get(a.climateObjectiveId),stem=g.observations.requiredStems.find(x=>x.stem===a.requiredStem);
   assert.ok(c.climateObjectiveIds.includes(a.climateObjectiveId));assert.equal(c.sourceRef.occurrenceId,a.contactedActorId);
   assert.deepEqual(a.otherExactActorIds,stem.exactVisibleIds.filter(x=>x!==a.contactedActorId));
   assert.equal(a.scope,g.sourceRef.alternative?'conditional-alternative':'baseline');
   assert.equal(a.observation,a.otherExactActorIds.length?'other-exact-occurrence-observed':partial?'other-exact-occurrence-unknown':'no-other-exact-visible-occurrence-observed');
   for(const k of ['replacementConfirmed','interferenceConfirmed','adequacyConfirmed'])assert.equal(a[k],null);
   inc(totals.supplyStates,a.observation);inc(totals.supplyScopes,a.scope);
  }
  for(const j of r.contactJoins){
   const c=contacts.get(j.contactId),l=links.get(j.linkId);
   assert.equal(c.sourceRef.candidateId,l.witness.candidateId);assert.equal(c.sourceRef.occurrenceId,j.actorId);
   assert.ok(l.actorIds.includes(j.actorId));assert.equal(j.context,compareContactContext(c.sourceRef,l.witness));
   assert.equal(j.compatibilityConfirmed,null);assert.equal(j.interferenceConfirmed,null);inc(totals.joinContexts,j.context);
  }
  totals[partial?'partial':'complete']++;totals.links+=r.links.length;totals.supply+=r.supplyReviews.length;totals.joins+=r.contactJoins.length;
  if(r.links.length)totals.chartsWithLinks++;if(r.supplyReviews.length)totals.chartsWithSupply++;if(r.contactJoins.length)totals.chartsWithJoins++;
 });
}
test('provisional emits no compatibility records',()=>{
 const {compatibilityReview:r}=analyzeUsefulElementCompatibility({saju:chartFromReference([...corpus.values()][0]),birthBasis:'provisional-chart'});
 assert.equal(r.status,'unavailable');assert.deepEqual(r.links,[]);assert.deepEqual(r.supplyReviews,[]);assert.deepEqual(r.contactJoins,[]);assert.equal(r.compatibilityConfirmed,null);
});
test.after(()=>console.log('D5_COMPATIBILITY_TOTALS '+JSON.stringify(totals)));
