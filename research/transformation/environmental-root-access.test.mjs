import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {reviewEnvironmentalRootAccess as review} from './environmental-root-access.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
const key=(...xs)=>JSON.stringify(xs);
const data=loadClassicalDevelopment();
const fixture=(id='G01',partial=false)=>{
 const saju=chartFromReference(data.cases.find(c=>c.id===id).pillars);
 if(partial)saju.pillars.hour=null;
 const r=reviewIntegratedTransformation({saju});
 assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));
 return {context:r.stages.rootAccess,environment:r.stages.branchEnvironment,sourceId:'test',premises:[]};
};
const water=r=>r.reviews.find(c=>c.candidateId==='year:month').participants.find(a=>a.element==='water');
const add=(f,id,state='supported')=>{if(!f.premises.some(p=>p.id===id))f.premises.push({id,state,sourceId:f.sourceId,ref:'test'});};
const path=f=>water(review(f)).alternatives.find(p=>p.steps.length>0);
const activate=(f,p,environment=true)=>{
 for(const c of p.nativePremises)add(f,c.id);
 if(environment)for(const c of p.compatibilityPremises)add(f,c.id);
};
test('G01/G02 preserve native water root paths while distinguishing the local metal environment',()=>{
 const a=review(fixture()),b=review(fixture('G02'));
 assert.equal(a.status,'diagnostic',a.reason);assert.equal(b.status,'diagnostic',b.reason);
 const x=water(a),y=water(b);
 assert.equal(x.alternatives.length,2);assert.equal(y.alternatives.length,2);
 assert.ok(x.alternatives.some(p=>p.root.id==='hidden:year:신'&&p.root.earthMoistureClass==='wet-earth'));
 assert.ok(y.alternatives.some(p=>p.root.id==='hidden:year:경'&&p.root.branch==='사'));
 assert.ok([x,y].every(q=>q.alternatives.some(p=>p.root.id==='hidden:hour:계')));
 assert.ok(x.alternatives.every(p=>p.root.role!=='residual'));
 assert.equal(x.conditionalAccessState,'unresolved');assert.equal(y.conditionalAccessState,'unresolved');
});
test('native path support does not assert environmental compatibility',()=>{
 const f=fixture(),p=path(f);assert.ok(p);activate(f,p,false);
 const r=water(review(f)),a=r.alternatives.find(x=>x.pathId===p.pathId);
 assert.equal(a.nativeState,'supported');assert.equal(a.environmentState,'unresolved');assert.equal(a.conditionalPathState,'unresolved');
});
test('explicit environment support does not establish native operation',()=>{
 const f=fixture(),p=path(f);for(const c of p.compatibilityPremises)add(f,c.id);
 const a=water(review(f)).alternatives.find(x=>x.pathId===p.pathId);
 assert.equal(a.environmentState,'supported');assert.equal(a.nativeState,'unresolved');assert.equal(a.conditionalPathState,'unresolved');
});
test('both screens supported only under assumptions, no actual effect',()=>{
 const f=fixture(),p=path(f);activate(f,p);const before=structuredClone(f),out=review(f),r=water(out),a=r.alternatives.find(x=>x.pathId===p.pathId);
 assert.equal(out.status,'diagnostic',out.reason);assert.equal(a.conditionalPathState,'supported');assert.equal(r.conditionalAccessState,'supported');assert.equal(r.actualRetention,null);assert.equal(out.actualSupply,null);assert.equal(out.allocation,null);assert.deepEqual(f,before);
});
test('environment opposition or conflict is local to the path screen',()=>{
 for(const s of ['opposed','conflicting']){
  const f=fixture(),p=path(f);activate(f,p);f.premises.find(x=>x.id===p.compatibilityPremises[0].id).state=s;
  const r=water(review(f)),a=r.alternatives.find(x=>x.pathId===p.pathId);
  assert.equal(a.nativeState,'supported');assert.equal(a.conditionalPathState,s);assert.equal(r.actualRetention,null);
 }
});
test('direct path uses the physical slot compatibility without fabricating a supply link',()=>{
 const f=fixture(),p=water(review(f)).alternatives.find(p=>!p.steps.length);
 assert.ok(p);assert.equal(p.compatibilityPremises.length,1);assert.equal(p.compatibilityPremises[0].id,key('root-environment-compatible',p.root.id));
});
test('all classical charts preserve exact native candidate path inventory and shared premise identities',()=>{
 const summaries=[];
 for(const c of data.cases){
  const f=fixture(c.id),r=review(f);assert.equal(r.status,'diagnostic',r.reason);
  const seen=new Map();
  for(const q of r.reviews)for(const a of q.participants){
   const n=f.context.reviews.find(x=>x.candidateId===q.candidateId).participants.find(x=>x.occurrenceId===a.occurrenceId);
   assert.equal(a.alternatives.length,n.alternatives.length);
   assert.equal(a.actualRetention,null);
   for(const p of a.alternatives){
    assert.equal(p.root.role==='residual',false);
    assert.equal(p.compatibilityPremises.length,p.steps.length+1);
    for(const g of p.compatibilityPremises){if(seen.has(g.id))assert.equal(g.state,seen.get(g.id));seen.set(g.id,g.state);}
   }
  }
  summaries.push({id:c.id,paths:r.reviews.flatMap(x=>x.participants).reduce((n,a)=>n+a.alternatives.length,0),environmentPremises:seen.size,pathStatus:r.pathStatus});
 }
 console.log('ENVIRONMENTAL_ACCESS '+JSON.stringify(summaries));
});
test('partial scope cannot invent a supply frontier',()=>{
 const r=review(fixture('G01',true));assert.equal(r.status,'partial',r.reason);assert.equal(r.pathCoverageComplete,false);assert.ok(r.reviews.flatMap(c=>c.participants).every(p=>!p.alternatives.length&&p.conditionalAccessState==='unresolved'));
});
for(const [name,mutate] of [
 ['foreign compatibility',f=>add(f,key('root-environment-compatible','foreign'))],
 ['residual seed promotion',f=>add(f,key('root-environment-compatible','hidden:year:계'))],
 ['duplicate assumption',f=>{const p=path(f).compatibilityPremises[0];add(f,p.id);f.premises.push({...f.premises[0],state:'opposed'});}],
 ['actual environment promotion',f=>f.environment.actualClimate=true],
 ['altered slot element',f=>f.environment.branches[0].slots.find(s=>s.stem==='신').element='wood'],
 ['missing native path',f=>f.context.reviews[0].participants[0].alternatives.pop()],
 ['foreign premise source',f=>{add(f,path(f).compatibilityPremises[0].id);f.premises[0].sourceId='foreign';}]
])test(name+' rejected',()=>{const f=structuredClone(fixture());mutate(f);assert.equal(review(f).status,'invalid-evidence');});
