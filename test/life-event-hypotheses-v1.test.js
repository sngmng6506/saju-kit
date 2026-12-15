import test from 'node:test';
import assert from 'node:assert/strict';
import {projectLifeEventHypotheses} from '../src/features/service/life-event-hypotheses-v1.js';
const target={y:2027,m:6,d:15,hh:12,mm:0};
const fixture=()=>({status:'diagnostic',completeHour:true,modules:{
 bodyUseTransition:{frames:[{target,status:'diagnostic',availableLayers:['daeun','seun','wolun'],relations:[
 {slots:['seun','month'],requiredTransitLayers:['seun'],branchSignals:[{type:'branch.sixHarmony'}]},
 {slots:['seun','day'],requiredTransitLayers:['seun'],branchSignals:[{type:'branch.clash'}]},
 {slots:['wolun','hour'],requiredTransitLayers:['wolun'],branchSignals:[{type:'branch.clash'}]},
 {slots:['daeun','seun'],requiredTransitLayers:['daeun','seun'],branchSignals:[{type:'branch.clash'}]}],
 arrivals:[{transitLayer:'daeun',stem:'을',canonicalTenGod:'편재'},{transitLayer:'seun',stem:'정',canonicalTenGod:'편관'},{transitLayer:'wolun',stem:'무',canonicalTenGod:'정인'}]}]},
 familyPerspectives:{rolePalaceReferences:[{role:'spouse',stem:'을',tenGod:'편재'}]},
 unified:{temporal:{frames:[{target,packet:{temporal:{knowledge:{layers:[],jointRoutes:[{requiredTransitLayers:['daeun','seun'],status:'new-structural-witness',knowledge:{label:'식상통관'}}]}}}}]}}
}});
const resolve=(o,p)=>p.slice(1).split('/').reduce((v,k)=>v?.[k.replaceAll('~1','/').replaceAll('~0','~')],o);
test('event alternatives retain provenance, separate scope and unresolved outcomes',()=>{
 const input=fixture(),before=JSON.stringify(input),out=projectLifeEventHypotheses(input),f=out.frames[0];
 assert.equal(JSON.stringify(input),before);
 assert.equal(out.selectionAuthority,false);
 assert.equal(out.empiricallyValidated,false);
 assert.equal(out.actualOutcome,null);
 assert.equal(f.cooccurrence.length,1);
 assert.deepEqual(f.cooccurrence[0].palaces,['month','day']);
 assert.equal(f.cooccurrence[0].actualLink,null);
 assert.ok(f.candidates.some(c=>c.ruleId==='career-role-contact'));
 assert.ok(f.candidates.some(c=>c.ruleId==='relationship-role-contact'&&c.scope==='seun'));
 assert.ok(f.candidates.some(c=>c.ruleId==='residence-resource-contact'&&c.scope==='wolun'));
 assert.ok(f.candidates.some(c=>c.ruleId==='native-route-식상통관'));
 for(const c of f.candidates){assert.equal(c.actualOutcome,null);assert.equal(c.direction,null);assert.ok(c.examples.includes('실제 변화 없음'));assert.ok(c.evidencePointers.every(p=>resolve(input,p)!==undefined));}
});
test('restricted and unavailable scope never generate events',()=>{
 const a=fixture();a.status='restricted';assert.deepEqual(projectLifeEventHypotheses(a).frames,[]);
 const b=fixture();delete b.modules.bodyUseTransition;assert.equal(projectLifeEventHypotheses(b).status,'unavailable');
});
test('missing hour, missing layer, missing spouse convention and unaligned target fail closed',()=>{
 const a=fixture();a.completeHour=false;a.status='partial';delete a.modules.familyPerspectives;a.modules.bodyUseTransition.frames[0].availableLayers=['seun'];a.modules.unified.temporal.frames[0].target={...target,d:16};
 const f=projectLifeEventHypotheses(a).frames[0];assert.equal(f.status,'partial');assert.ok(f.candidates.every(c=>c.scope==='seun'&&c.domain!=='relationships'&&c.domain!=='projects'&&c.domain!=='residence'&&!c.ruleId.startsWith('native-route-')));
});
test('generic permutation over palaces and contact types, no fixed birth or gender',()=>{
 for(const p of ['year','month','day','hour'])for(const kind of ['branch.clash','branch.sixHarmony','branch.harm','branch.break','branch.mutualPunishment','branch.wonjin']){
 const a=fixture();a.modules.bodyUseTransition.frames[0].relations=[{slots:['seun',p],requiredTransitLayers:['seun'],branchSignals:[{type:kind}]}];const f=projectLifeEventHypotheses(a).frames[0];
 assert.ok(f.candidates.some(c=>c.ruleId==='palace-'+p+'-'+kind));assert.equal(f.cooccurrence.length,0);
 }
});

test('hoisted temporal packet retains hidden arrivals, joint routes and real pointers',()=>{
 const a=fixture(),local=a.modules.unified.temporal.frames[0].packet.temporal;
 local.knowledge.layers=[{layer:'daeun',arrivals:[{location:'hidden-stem',stem:'을',tenGod:'편재'}]}];
 a.modules.bodyUseTransition.frames[0].arrivals=a.modules.bodyUseTransition.frames[0].arrivals.filter(x=>x.stem!=='을');
 const baseline=projectLifeEventHypotheses(a).frames[0].candidates;
 for(const destination of ['shared','natal']){
  const b=JSON.parse(JSON.stringify(a)),u=b.modules.unified;
  const value=u.temporal.frames[0].packet.temporal;delete u.temporal.frames[0].packet.temporal;
  if(destination==='shared')u.temporal.shared={packet:{temporal:value}};
  else{u.natal={packet:{temporal:value}};u.natalReferences={packet:['temporal']};}
  const projected=projectLifeEventHypotheses(b).frames[0].candidates;
  assert.deepEqual(projected.map(c=>c.id),baseline.map(c=>c.id));
  assert.ok(projected.some(c=>c.ruleId==='relationship-role-contact'&&c.scope==='seun'));
  for(const c of projected)assert.ok(c.evidencePointers.every(p=>resolve(b,p)!==undefined));
 }
});
