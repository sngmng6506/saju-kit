import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getSaju,analyzePatternOutcomeV10} from '../../src/index.js';
import {stemInfo} from '../../src/core/elements.js';
import {projectHiddenExpression as run} from './hidden-expression-v1.mjs';
const owner=saju=>analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'}).efficacyReview.mechanismReview;
const chart=ps=>({pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,ps[i]?{stem:ps[i][0],branch:ps[i][1],text:ps[i]}:null]))});
const cases=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-outcome-role-policy-source-v1.json',import.meta.url))).cases;
function audit(charts){
 const stats={charts:0,slots:0,expression:{},partialSlots:0,dayMatch:0,disrupted:0,relations:0,coverage:{}};
 for(const saju of charts){const m=owner(saju),before=JSON.stringify(m),o=run(saju,m);stats.charts++;
  assert.equal(o.selectionAuthority,false);assert.equal(o.effective,null);assert.equal(o.slots.length,m.hiddenAccessContext.slots.length);
  const v=Object.entries(saju.pillars).filter(([p,x])=>p!=='day'&&x).map(([p,x])=>({id:'visible:'+p,stem:x.stem,element:stemInfo(x.stem).element}));
  for(const s of o.slots){const x=m.hiddenAccessContext.slots.find(x=>x.id===s.id),exact=v.filter(x=>x.stem===s.stem).map(x=>x.id),other=v.filter(x=>x.stem!==s.stem&&x.element===s.element).map(x=>x.id);
   assert.deepEqual(s.projections.map(p=>p.visibleId),exact);assert.deepEqual(s.otherStemIds,other);assert.equal(s.expression,exact.length?(other.length?'exact-and-other-stem':'exact-only'):other.length?'other-stem-only':'no-external-projection-observed');
   const r=m.rootContext.occurrences.find(r=>r.id===s.id);assert.deepEqual(s.rootAxes,r.rootAxes);assert.deepEqual(s.seasonal,r.seasonal);assert.deepEqual(s.rootSlot,m.rootContext.slots.find(r=>r.id===s.id));
   assert.equal(s.exactProjectionObserved,exact.length?true:saju.pillars.hour?false:null);assert.equal(s.otherStemObserved,other.length?true:saju.pillars.hour?false:null);assert.equal(s.substitutionConfirmed,null);assert.equal(s.accessConfirmed,null);
   stats.slots++;stats.partialSlots+=Number(!saju.pillars.hour);stats.dayMatch+=Number(x.dayReferenceMatches);stats.disrupted+=Number(x.clashIds.length>0||x.competingTargetFormationIds.length>0);stats.expression[s.expression]=(stats.expression[s.expression]??0)+1;
  }
  const actionMap=new Map(m.groundedSupply.actions.map(x=>[x.edgeId,x]));
  assert.deepEqual(o.relations.map(r=>r.actionId).sort(),m.hiddenAccessContext.relations.flatMap(r=>r.literalActionIds).sort());
  for(const a of o.relations){const x=actionMap.get(a.actionId),g=m.hiddenAccessContext.relations.find(r=>r.id===a.relationId);
   const external=id=>id.startsWith('visible:')?[id]:v.filter(t=>t.stem===id.split(':')[2]).map(t=>t.id);
   const exp=external(x.from).flatMap(f=>external(x.to).map(t=>f+'>'+t)).filter(id=>actionMap.get(id)?.kind===x.kind).sort();
   assert.deepEqual(a.exactEndpointAlternativeIds,[...new Set(exp)]);assert.deepEqual(a.otherConstituentAlternativeIds,g.alternativeVisibleActionIds.filter(id=>!exp.includes(id)));assert.equal(a.substitutionConfirmed,null);assert.equal(a.effective,null);
   stats.relations++;stats.coverage[a.coverage]=(stats.coverage[a.coverage]??0)+1;
  }assert.equal(JSON.stringify(m),before);
 }console.log(JSON.stringify(stats));return stats;
}
test('existing source development charts and partial variants',()=>{const t=audit(cases.flatMap(c=>[chart(c.pillars),chart([...c.pillars.slice(0,3),null])]));assert.equal(t.charts,24);assert.ok(t.coverage['aggregate-alternative-only']>0);});
test('calendar-derived fixed-three-pillar hour probes',()=>{const dates=[{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}];const t=audit(dates.flatMap(b=>[getSaju(b),...Array.from({length:12},(_,i)=>getSaju({...b,hh:2*i,mm:0}))]));assert.equal(t.charts,52);assert.ok(t.expression['other-stem-only']>0);});
test('same-element and day reference are not exact external expression; forged projections rejected',()=>{
 const saju=chart(['갑인','경신','병오','을묘']),m=owner(saju),o=run(saju,m);
 const wood=o.slots.find(x=>x.id==='hidden:hour:을'),fire=o.slots.find(x=>x.id==='hidden:year:병');
 assert.equal(wood.expression,'exact-and-other-stem');assert.equal(fire.dayReferenceMatches,true);assert.equal(fire.exactProjectionObserved,false);
 const bad=structuredClone(m);bad.hiddenAccessContext.slots.find(x=>x.id===wood.id).projections.push({...bad.hiddenAccessContext.slots.find(x=>x.id===wood.id).projections[0],visibleId:'visible:year'});assert.throws(()=>run(saju,bad),/Invalid hidden expression evidence/);
 const bad2=structuredClone(m);const g=bad2.hiddenAccessContext.relations.find(g=>g.alternativeVisibleActionIds.length);assert.ok(g);g.alternativeVisibleActionIds=[];assert.throws(()=>run(saju,bad2),/Invalid hidden expression evidence/);
});
