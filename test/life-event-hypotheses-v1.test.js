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

test('classical principle provenance is separate from modern event claims',()=>{
 const a=projectLifeEventHypotheses(fixture()),ids=new Set(a.sources.map(s=>s.id));
 assert.equal(ids.size,5);
 for(const c of a.frames[0].candidates){
  assert.ok(c.sourceReview.sourceIds.length>0);
  assert.ok(c.sourceReview.sourceIds.every(x=>ids.has(x)));
  assert.equal(c.sourceReview.classicalEventClaim,false);
  assert.equal(c.sourceReview.eventAttribution,'modern-editorial-extension');
 }
});
test('native review keeps competing directions and exact threat identity without selecting outcomes',()=>{
 const a=fixture(),u=a.modules.unified,k=u.temporal.frames[0].packet.temporal.knowledge;
 const damage={candidateId:'c1',ruleId:'officer-hurting',witnessId:'w1',kind:'damage',threat:null};
 const rescue={candidateId:'c1',ruleId:'officer-resource-rescue',witnessId:'w2',kind:'rescue',threat:{ruleId:'officer-hurting',witnessId:'w1'}};
 u.natal={packet:{routes:[{...damage,state:'unresolved'},{...damage,candidateId:'c2',state:'unresolved'}]}};
 k.layers=[{layer:'seun',existingChanges:[{...damage,status:'mixed-review',signals:[{direction:'injury-candidate'},{direction:'recovery-candidate'}]}],
 newRoutes:[{...rescue,requiredTransitLayers:['seun'],status:'new-structural-witness',knowledge:{label:'인성제상호관'}}]}];
 k.jointRoutes=[{...rescue,candidateId:'c3',requiredTransitLayers:['daeun','seun'],status:'new-structural-witness',knowledge:{label:'인성제상호관'}}];
 const f=projectLifeEventHypotheses(a).frames[0],rows=f.mechanismReview.rows;
 assert.equal(rows.length,3);assert.equal(rows[0].review,'mixed-candidates');
 assert.equal(rows[0].natalRoutePointers.length,1);
 assert.equal(rows[1].review,'recovery-structure');assert.equal(rows[1].threatPointers.length,2);
 assert.equal(rows[2].threatPointers.length,0);
 assert.equal(f.mechanismReview.actualSelection,null);
 for(const row of rows){assert.equal(row.actualEffect,null);for(const p of [row.pointer,...row.natalRoutePointers,...row.threatPointers,...row.signals.map(s=>s.pointer)])assert.ok(resolve(a,p)!==undefined);}
 assert.ok(f.candidates.some(c=>c.ruleId==='existing-route-officer-hurting'));
 assert.ok(f.candidates.some(c=>c.ruleId==='native-route-officer-resource-rescue'&&c.scope==='seun'));
});
test('unmapped native rules remain review-only and unavailable scope is not a negative finding',()=>{
 const a=fixture(),k=a.modules.unified.temporal.frames[0].packet.temporal.knowledge;
 k.jointRoutes=[{candidateId:'c',ruleId:'unmapped',witnessId:'w',kind:'support',requiredTransitLayers:['daeun','seun'],status:'new-structural-witness'}];
 const f=projectLifeEventHypotheses(a).frames[0];
 assert.equal(f.mechanismReview.rows[0].domain,null);
 assert.ok(!f.candidates.some(c=>c.ruleId.includes('unmapped')));
 delete a.modules.unified.temporal.frames[0].packet.temporal;
 assert.equal(projectLifeEventHypotheses(a).frames[0].mechanismReview.status,'unavailable');
});

const horseFixture=()=>{
 const a=fixture(),k=a.modules.unified.temporal.frames[0].packet.temporal.knowledge;
 const rule=(basis)=>({id:'yeokma',basisPosition:basis,basisField:'branch',basisValue:'축',matchField:'branch',targets:['해'],key:'horse-'+basis});
 a.modules.cycles={modules:{shinsal:{rules:[rule('year'),rule('day')],observations:[]}}};
 k.layers=[{layer:'daeun',pillar:'계묘'},{layer:'seun',pillar:'신해'},{layer:'wolun',pillar:'무오'}];
 return a;
};
test('horse arrivals deduplicate basis hits; same-layer role and palace restrict purposes',()=>{
 const a=horseFixture(),f=projectLifeEventHypotheses(a).frames[0],m=f.movementReview;
 assert.equal(m.status,'diagnostic');assert.equal(m.hits.length,1);
 assert.deepEqual(m.hits[0].bases,['year','day']);assert.equal(m.hits[0].witnesses.length,2);
 assert.equal(m.hits[0].actualMovement,null);
 assert.deepEqual(m.hits[0].purposeCandidates.map(x=>x.purpose),['career']);
 assert.ok(f.candidates.some(c=>c.ruleId==='movement-purpose-career'&&c.scope==='seun'));
 assert.ok(!f.candidates.some(c=>c.ruleId==='movement-purpose-residence'));
 for(const h of m.hits){for(const p of h.evidencePointers)assert.ok(resolve(a,p)!==undefined);for(const c of h.purposeCandidates)for(const p of [...c.evidencePointers,...c.mechanismPointers])assert.ok(resolve(a,p)!==undefined);}
});
test('natal horse activation requires exact observed palace and matching rule',()=>{
 const a=horseFixture(),k=a.modules.unified.temporal.frames[0].packet.temporal.knowledge;
 k.layers[1].pillar='정사';
 a.modules.cycles.modules.shinsal.observations=[{id:'yeokma',ruleKey:'horse-year',basis:{position:'year'},target:{position:'day',field:'branch',value:'해'}}];
 const f=projectLifeEventHypotheses(a).frames[0];
 assert.equal(f.movementReview.hits.length,1);assert.equal(f.movementReview.hits[0].mode,'natal-horse-clash');
 assert.equal(f.movementReview.hits[0].palace,'day');
 assert.equal(f.movementReview.hits[0].purposeCandidates.length,0);
 a.modules.cycles.modules.shinsal.observations[0].ruleKey='wrong';
 assert.equal(projectLifeEventHypotheses(a).frames[0].movementReview.hits.length,0);
});
test('horse arrival alone has no specific purpose; unavailable and finer scope are distinct',()=>{
 const a=horseFixture(),frame=a.modules.bodyUseTransition.frames[0],k=a.modules.unified.temporal.frames[0].packet.temporal.knowledge;
 frame.relations=[];k.layers[1].pillar='정미';k.layers[2].pillar='신해';
 const f=projectLifeEventHypotheses(a).frames[0];assert.equal(f.movementReview.hits.length,1);
 assert.equal(f.movementReview.hits[0].layer,'wolun');assert.equal(f.movementReview.hits[0].purposeCandidates.length,0);
 assert.ok(f.candidates.filter(c=>c.ruleId.startsWith('movement-')).every(c=>c.scope==='wolun'));
 assert.equal(f.movementReview.actualDestination,null);
 delete a.modules.cycles;
 assert.equal(projectLifeEventHypotheses(a).frames[0].movementReview.status,'unavailable');
});
