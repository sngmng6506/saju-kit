import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {reviewBranchEnvironment} from './branch-environment.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';

const data=loadClassicalDevelopment();
const fixture=pillars=>{
 const saju=chartFromReference(pillars),r=reviewIntegratedTransformation({saju});
 assert.equal(r.status,'diagnostic',JSON.stringify(r.issues));
 return {saju,competition:r.competition,shared:r.stages.natalActions.context.shared};
};
const replay=id=>{const c=data.cases.find(x=>x.id===id);return reviewBranchEnvironment(fixture(c.pillars));};
const row=(r,id)=>r.reviews.find(c=>c.candidateId===id);
test('opposite Wu-Gui readings retain distinct local branch environments, not verdicts',()=>{
 const a=replay('G01'),b=replay('G02'),x=row(a,'year:month'),y=row(b,'year:month');
 assert.equal(a.status,'diagnostic',a.reason);assert.equal(b.status,'diagnostic',b.reason);
 assert.equal(x.caseAnalogy.ownBranchMotif,'chou-moist-earth-context');
 assert.equal(y.caseAnalogy.ownBranchMotif,'si-fire-context');
 assert.equal(x.caseAnalogy.actualRetention,null);assert.equal(y.caseAnalogy.actualTransformation,null);
 const p=x.participants.find(q=>q.element==='water'),q=y.participants.find(q=>q.element==='water');
 assert.ok(p.matchingSlots.some(s=>s.slotId==='hidden:year:계'&&s.role==='residual'&&s.actualAccess===null));
 assert.ok(!q.matchingSlots.some(s=>s.slotId==='hidden:year:계'));
 assert.ok([p,q].every(s=>s.matchingSlots.some(t=>t.slotId==='hidden:hour:계'&&t.role==='middle')));
});
test('native summer wood and winter metal context use distinct source motifs',()=>{
 const a=reviewBranchEnvironment(fixture(['己丑','丙午','甲辰','己未']));
 const b=reviewBranchEnvironment(fixture(['己丑','丙子','庚辰','乙未']));
 assert.equal(a.status,'diagnostic',a.reason);assert.equal(b.status,'diagnostic',b.reason);
 assert.ok(a.climateMotifs.some(m=>m.motif==='summer-wood-moist-earth-cultivation'));
 assert.ok(a.climateMotifs.some(m=>m.motif==='summer-wood-dry-earth-fire-aggravation'));
 assert.ok(b.climateMotifs.some(m=>m.motif==='winter-metal-moist-earth-water-aggravation'));
 assert.ok(b.climateMotifs.every(m=>m.actualEffect===null));
});
test('Geng spring/summer source does not generalize to every metal slot',()=>{
 const a=reviewBranchEnvironment(fixture(['庚辰','辛巳','甲午','己未']));
 assert.ok(a.climateMotifs.some(m=>m.scope==='visible-geng-season'));
 assert.ok(a.climateMotifs.filter(m=>m.scope==='visible-geng-season').every(m=>m.subject==='visible:year'));
});
test('winter Wu-Gui chart does not inherit summer case motif',()=>{
 const a=reviewBranchEnvironment(fixture(['癸丑','戊子','丙午','壬辰']));
 assert.equal(row(a,'year:month').caseAnalogy,null);
});
test('all classical charts: observed branch slots exactly preserved',()=>{
 const compact=[];
 for(const c of data.cases){
  const f=fixture(c.pillars),r=reviewBranchEnvironment(f);
  assert.equal(r.status,'diagnostic',r.reason);
  assert.equal(r.actualClimate,null);
  assert.deepEqual(r.branches.flatMap(b=>b.slots.map(s=>({id:s.id,element:s.element,role:s.role,state:s.state}))).sort((a,b)=>a.id.localeCompare(b.id)),f.shared.rootSlots.map(s=>({id:s.id,element:s.element,role:s.role,state:s.state})).sort((a,b)=>a.id.localeCompare(b.id)));
  assert.ok(r.reviews.every(q=>q.actualTransformation===null));
  compact.push({id:c.id,season:r.season,wet:r.branches.filter(b=>b.earthMoistureClass==='wet-earth').map(b=>b.position),dry:r.branches.filter(b=>b.earthMoistureClass==='dry-earth').map(b=>b.position),motifs:r.climateMotifs.map(m=>m.motif),analogies:r.reviews.filter(q=>q.caseAnalogy).map(q=>q.caseAnalogy.ownBranchMotif)});
 }
 console.log('BRANCH_ENVIRONMENT '+JSON.stringify(compact));
});
test('partial hour does not fabricate absent branch or climate efficacy',()=>{
 const f=fixture(['癸丑','戊午','丙午','壬辰']);f.saju.pillars.hour=null;
 const r=reviewIntegratedTransformation({saju:f.saju});assert.equal(r.status,'partial',JSON.stringify(r.issues));
 const e=reviewBranchEnvironment({saju:f.saju,competition:r.competition,shared:r.stages.natalActions.context.shared});
 assert.equal(e.status,'partial',e.reason);assert.equal(e.branches.length,3);assert.equal(e.actualClimate,null);assert.equal(e.coverageComplete,false);
});
for(const [name,mutate] of [
 ['missing root',f=>f.shared.rootSlots.pop()],
 ['changed hidden role',f=>f.shared.rootSlots[0].role='fake'],
 ['promoted root effect',f=>f.shared.occurrences[0].rootEffect=true],
 ['changed visible element',f=>f.shared.occurrences.find(a=>a.occurrenceId==='visible:year').element='wood']
])test(name+' rejected',()=>{const f=structuredClone(fixture(['癸丑','戊午','丙午','壬辰']));mutate(f);assert.equal(reviewBranchEnvironment(f).status,'invalid-evidence');});
