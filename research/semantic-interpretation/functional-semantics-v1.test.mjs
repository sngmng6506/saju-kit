import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';
import {projectFunctionalSemantics as project} from './functional-semantics-v1.mjs';
const gods=['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'];
const make=(a,b,kind,partial=false)=>{const status=partial?'partial':'diagnostic',occurrences=[{id:'visible:day',layer:'visible',tenGod:'비견',dayReference:true},{id:'visible:year',layer:'visible',tenGod:a},{id:'visible:month',layer:'visible',tenGod:b}];return [{status,selectionAuthority:false,occurrences},{status,completeHour:!partial,selectionAuthority:false,effectiveSupply:null,occurrences:occurrences.map(o=>({id:o.id,layer:o.layer,effectiveSupply:null})),actions:[{edgeId:'visible:year>visible:month',from:'visible:year',to:'visible:month',kind,effective:null,selectionAuthority:false}]}]};
test('all synthetic role pairs preserve scope, inventory, and closed authority',()=>{
 for(const a of gods)for(const b of gods)for(const k of ['generate','control'])for(const p of [false,true]){
  const args=make(a,b,k,p),before=JSON.stringify(args),out=project(...args);
  assert.equal(out.status,p?'partial':'diagnostic');
  assert.equal(out.functions.length+out.unclassifiedActionIds.length,1);
  assert.equal(out.selectionAuthority,false);assert.equal(out.effective,null);
  assert.ok(out.functions.every(f=>f.effective===null&&f.necessityConfirmed===null));
  assert.equal(JSON.stringify(args),before);
 }
});
test('exact food and hurting roles stay distinct; peer and day are not aliased',()=>{
 for(const [a,b,k,id] of [['식신','편관','control','food-controls-killing'],['상관','편관','control','hurting-controls-killing'],['정재','정인','control','wealth-controls-resource'],['정인','비견','generate','resource-peer-supply'],['겁재','상관','generate','peer-output-supply']])assert.equal(project(...make(a,b,k)).functions[0].functionId,id);
 assert.equal(project(...make('식신','정관','control')).functions[0].functionId,'output-controls-officer');
});
test('reject promoted effects and duplicate identities',()=>{
 const args=make('식신','편관','control');args[1].actions[0].effective=true;assert.equal(project(...args).status,'invalid-evidence');
 args[1].actions[0].effective=null;args[1].actions.push(args[1].actions[0]);assert.equal(project(...args).status,'invalid-evidence');
});
const {cases}=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-outcome-role-policy-source-v1.json',import.meta.url)));
for(const c of cases)for(const partial of [false,true])test(c.id+(partial?':partial':':complete'),()=>{
 const saju={pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:c.pillars[i][0],branch:c.pillars[i][1],text:c.pillars[i]}]))};
 const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION});
 const m=r.efficacyReview.mechanismReview, before=JSON.stringify(r);
 const out=project(m.roleCapacity,m.groundedSupply);
 assert.equal(out.status,partial?'partial':'diagnostic');
 assert.deepEqual(out.unclassifiedActionIds,[]);
 assert.equal(out.functions.length,m.groundedSupply.actions.length);
 const actors=new Map(m.roleCapacity.occurrences.map(a=>[a.id,a]));
 const actions=new Map(m.groundedSupply.actions.map(a=>[a.edgeId,a]));
 for(const f of out.functions){
  const a=actions.get(f.actionId);
  assert.deepEqual([f.actorId,f.targetId,f.relation],[a.from,a.to,a.kind]);
  assert.equal(f.actorTenGod,actors.get(a.from).tenGod);assert.equal(f.targetTenGod,actors.get(a.to).tenGod);
  assert.equal(f.sourceBasis,a.sourceBasis);assert.equal(f.targetAccess,a.targetAccess);
  if(partial)assert.ok(![f.actorId,f.targetId].some(id=>id.split(':')[1]==='hour'));
  assert.equal(f.effective,null);assert.equal(f.necessityConfirmed,null);assert.equal(f.adequacyConfirmed,null);assert.equal(f.selectionAuthority,false);
 }
 assert.equal(out.selectionAuthority,false);assert.equal(out.effective,null);
 assert.equal(r.selectionAuthority,false);assert.equal(r.formed,null);
 assert.equal(JSON.stringify(r),before);
});
