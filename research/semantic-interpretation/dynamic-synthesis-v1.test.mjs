import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeDynamicSynthesis,selectDynamicEvidence,analyzeDynamicTiming,DYNAMIC_SYNTHESIS_VERSION,DYNAMIC_TIMING_VERSION,DYNAMIC_CONTACT_CONVENTION,PALACE_STARS_CONVENTION} from 'saju-kit/service';
const opts={policy:DYNAMIC_SYNTHESIS_VERSION,convention:DYNAMIC_CONTACT_CONVENTION,palaceConvention:PALACE_STARS_CONVENTION,birthBasis:'verified-chart',kinshipConvention:'classical-male-chart',transitLayers:['seun','wolun'],targets:Array.from({length:12},(_,i)=>({y:2020+i,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}))};
test('60 charts x 12 frames: exact series and deduplicated evidence closure',()=>{
 let count=0;
 for(let i=0;i<60;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeDynamicSynthesis({...opts,birth});
 for(const f of r.frames){
 const q=selectDynamicEvidence(r,{frameIndex:f.index});
 assert.deepEqual(q.rows,f.rows);assert.deepEqual(q.rows.map(x=>x.seriesId),r.base.frames[f.index].rows.map(x=>x.id));
 for(const [field,table] of [['contactIds','contacts'],['linkIds','links'],['groupIds','groups'],['pairIds','pairs'],['natalContactIds','natalContacts'],['palaceContactIds','palaceContacts']]){
 const ids=new Set(q.rows.flatMap(x=>x[field]));assert.deepEqual(new Set(q.evidence[table].map(x=>x.id)),ids);assert.equal(q.evidence[table].length,ids.size);
 }
 for(const row of q.rows){assert.equal(row.independentEvidence,false);assert.ok(q.series.some(s=>s.id===row.seriesId));if(row.family==='group'){assert.deepEqual(row.directActorIds,[]);assert.deepEqual(row.contextActorIds,[]);}count++;}
 }
 }
 assert.ok(count>0);
});
test('query intersection, preservation, restricted scope',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0},r=analyzeDynamicSynthesis({...opts,birth});
 assert.deepEqual(r.base,analyzeDynamicTiming({...opts,birth,policy:DYNAMIC_TIMING_VERSION}));
 for(const f of r.frames){
 const q=selectDynamicEvidence(r,{frameIndex:f.index,palaceId:'day-branch'});
 assert.deepEqual(q.rows,f.rows.filter(x=>[...x.directPalaceIds,...x.contextPalaceIds,...x.groupPalaceIds].includes('day-branch')));
 const row=q.rows[0];if(row){const selected=selectDynamicEvidence(r,{frameIndex:f.index,palaceId:'day-branch',seriesId:row.seriesId});assert.equal(selected.rows.length,1);selected.rows.length=0;assert.ok(f.rows.length);}
 }
 assert.throws(()=>selectDynamicEvidence(r,{frameIndex:-1}));assert.throws(()=>selectDynamicEvidence(r,{frameIndex:0,unknown:1}));
 const q=analyzeDynamicSynthesis({...opts,birth,birthBasis:'provisional-chart'});assert.ok(q.frames.every(f=>!f.rows.length));assert.deepEqual(selectDynamicEvidence(q,{frameIndex:0}).rows,[]);
});

test('signal-level closure excludes incidental contacts and preserves compound control',()=>{
 const expected={'full-repeat':['stem.repeat','branch.repeat'],'stem-repeat-only':['stem.repeat'],'branch-repeat-only':['branch.repeat'],'stem-control-branch-clash':['stem.control','branch.clash'],'stem-combine-branch-clash':['stem.combine','branch.clash'],'stem-combine-branch-combine':['stem.combine','branch.sixHarmony'],'same-stem-branch-clash':['stem.repeat','branch.clash']};
 let controls=0,partialClashes=0;
 for(let i=0;i<24;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%23,mm:0};
 const r=analyzeDynamicSynthesis({...opts,birth});
 for(const f of r.frames){
 const q=selectDynamicEvidence(r,{frameIndex:f.index});
 for(const row of q.rows.filter(x=>x.family==='pillar-pair')){
 const obs=q.observations.find(o=>o.id===row.seriesId);
 const pair=q.evidence.pairs.find(p=>p.id===row.pairIds[0]);
 const signal=obs.detail.signal,cs=q.evidence.contacts.filter(c=>row.contactIds.includes(c.id));
 assert.deepEqual(cs.map(c=>c.type).sort(),[...expected[signal]].sort());
 if(signal==='stem-control-branch-clash'){controls++;const c=cs.find(c=>c.type==='stem.control');const d=c.slots[0]===pair.left.id?pair.stemRelation.direction:pair.stemRelation.direction==='left-to-right'?'right-to-left':'left-to-right';assert.equal(c.direction,d);if(pair.scope==='natal-transit')assert.ok(row.directPalaceIds.includes(pair.left.id+'-stem')&&row.directPalaceIds.includes(pair.left.id+'-branch'));}
 if(signal==='stem-repeat-only'&&pair.branchClash){partialClashes++;assert.ok(cs.every(c=>c.layer==='stem'));}
 }
 }
 }
 assert.ok(controls>0&&partialClashes>0);
});

test('actor identity and ten-god predicates must share an occupant witness',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0},r=analyzeDynamicSynthesis({...opts,birth});
 const occupants=r.base.base.palace.palaces.flatMap(p=>p.occupants);
 const byId=new Map(occupants.map(a=>[a.id,a]));
 let crossActorCases=0,positiveCases=0;
 for(const f of r.frames){
  for(const row of f.rows){
   const actors=[...new Set([...row.directActorIds,...row.contextActorIds])].map(id=>byId.get(id));
   for(const a of actors){
    const query={frameIndex:f.index,seriesId:row.seriesId,actorId:a.id};
    assert.equal(selectDynamicEvidence(r,{...query,tenGod:a.canonicalTenGod}).rows.length,1);
    positiveCases++;
    for(const god of new Set(actors.map(b=>b.canonicalTenGod).filter(g=>g!==a.canonicalTenGod))){
     assert.equal(selectDynamicEvidence(r,{frameIndex:f.index,seriesId:row.seriesId,tenGod:god}).rows.length,1);
     assert.deepEqual(selectDynamicEvidence(r,{...query,tenGod:god}).rows,[]);
     crossActorCases++;
    }
   }
  }
 }
 assert.ok(positiveCases>0&&crossActorCases>0,'fixture must exercise different ten-gods within the same row');
});
