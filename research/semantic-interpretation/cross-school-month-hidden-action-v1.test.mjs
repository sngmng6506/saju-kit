import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeMonthHiddenAction,MONTH_HIDDEN_ACTION_VERSION} from 'saju-kit/service';
const opts={birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:MONTH_HIDDEN_ACTION_VERSION};
test('source hypotheses preserve literal month roles and compare only declared command axis',()=>{
 let variants=0,exact=0,elementOnly=0,mismatch=0,unavailable=0,comparisons=0,changed=0,roles=0;
 const births=Array.from({length:36},(_,i)=>({y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}));
 births.push({y:2000,m:2,d:5,hh:12,mm:0},{y:2000,m:4,d:14,hh:12,mm:0});
 for(const birth of births){
 const r=analyzeMonthHiddenAction({...opts,birth});
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const a=r.access.frames[0].scenarios[j],cap=r.access.capacity.frames[0].scenarios[j];
 assert.deepEqual(s.monthHidden,a.hidden.filter(h=>h.slot==='month'));
 assert.equal(s.monthHidden.filter(h=>h.role==='principal').length,1);
 assert.equal(s.variants.length,r.command.hypotheses.length);
 if(birth.hh===null)assert.deepEqual(s.variants,[]);
 for(const [i,v] of s.variants.entries()){
 const h=r.command.hypotheses[i];assert.deepEqual(v.command,h.command);assert.equal(v.commandResolved,false);
 assert.deepEqual(v.exactHiddenIds,h.command?.stem?s.monthHidden.filter(m=>m.stem===h.command.stem).map(m=>m.id):[]);
 for(const m of v.members){const source=s.monthHidden.find(x=>x.id===m.hiddenId);assert.equal(m.role,source.role);assert.deepEqual(m.exactProjectionActorIds,source.exactProjectionActorIds);}
 if(v.slotBasis==='exact-literal-month-stem')exact++;
 if(v.slotBasis==='element-only-source-notation'){elementOnly++;assert.equal(v.exactHiddenIds.length,0);}
 if(v.slotBasis==='source-stem-not-in-literal-month'){mismatch++;assert.equal(v.exactHiddenIds.length,0);}
 if(!v.command){unavailable++;assert.deepEqual(v.actorAxes,[]);}
 for(const ax of v.actorAxes){
 const p=cap.profiles.find(x=>x.actorId===ax.actorId);
 const {principalSupport,seasonSupport,...other}=p.axes;
 const {commandSupport,...remaining}=ax.axes;
 assert.deepEqual(remaining,other);assert.equal(typeof commandSupport,'boolean');
 }
 for(const c of v.candidates){const prior=cap.candidates.find(x=>x.candidateId===c.candidateId);
 assert.equal(c.witnesses.length,prior.witnesses.length);
 for(const [n,w] of c.witnesses.entries()){
 assert.equal(w.witnessId,prior.witnesses[n].witnessId);
 for(const role of w.monthRoles){assert.ok(s.monthHidden.some(m=>m.id===role.hiddenId));roles++;}
 for(const x of w.comparisons){assert.equal(x.actualForceComparison,null);if(x.baselineRelation!==x.commandRelation)changed++;comparisons++;}
 }
 }
 variants++;
 }
 }
 }
 assert.ok(variants>0&&exact>0&&elementOnly>0&&mismatch>0&&unavailable>0&&comparisons>0&&roles>0);
 console.log('V53_MONTH_ACTION '+JSON.stringify({variants,exact,elementOnly,mismatch,unavailable,comparisons,changed,roles}));
});
test('restricted chart has no command hypotheses',()=>{
 const r=analyzeMonthHiddenAction({...opts,birthBasis:'provisional-chart',birth:{y:2000,m:2,d:5,hh:12,mm:0}});
 assert.equal(r.command,null);assert.deepEqual(r.frames[0].scenarios,[]);
});
