import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,analyzePatternOutcomeV10} from '../../src/index.js';
import {analyzeHourJointCoverageResearch as run,summarizeJointCandidate as summarize} from './hour-joint-coverage-v1.mjs';
const dates=[{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}];
const key=r=>JSON.stringify([r.ruleId,r.witnessId]);
const owner=saju=>analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'}).efficacyReview.mechanismReview.candidates.map(c=>c.joint);
for(const birth of dates)test('native joint coverage '+JSON.stringify(birth),()=>{
 const saju=getSaju(birth),before=JSON.stringify(saju),o=run({saju,birthBasis:'verified-chart'});
 assert.equal(JSON.stringify(saju),before);assert.equal(o.selectionAuthority,false);assert.equal(o.resolutionConfirmed,null);
 const totals={candidates:0,multi:0,multiCovered:0,multiSamples:0,multiShared:0,multiSupportShared:0,multiSupportedSamples:0};
 const compare=(actual,expected)=>{
  assert.equal(actual.length,expected.length);
  for(let i=0;i<actual.length;i++){
   const x=actual[i],j=expected[i];totals.candidates++;
   assert.equal(x.candidateId,j.candidateId);assert.equal(x.status,j.status);assert.equal(x.threatCount,j.threats.length);assert.equal(x.supportCount,j.supports.length);
   const n=j.threats.filter(t=>t.alternatives.length).length;
   assert.equal(x.coveredThreatCount,n);assert.equal(x.allThreatsHaveObservedAlternative,j.threats.length?n===j.threats.length:null);
   assert.equal(x.resolutionConfirmed,null);assert.equal(x.selectionAuthority,false);
   if(x.threatCount>=2){totals.multi++;totals.multiCovered+=Number(n===x.threatCount);}
   if(!j.search){assert.equal(x.modes,null);continue;}
   for(const mode of ['observed','supportedOnly']){
    const a=j.search[mode].allocationReview,m=x.modes[mode];
    assert.equal(m.status,j.search[mode].status);assert.equal(m.allocationStatus,a.status);assert.equal(m.exhaustive,a.exhaustive);assert.equal(m.sampleCount,a.samples.length);
    let shared=0,supportShared=0;
    for(let k=0;k<a.samples.length;k++){
     const p=a.samples[k],s=m.samples[k];assert.equal(s.id,p.id);
     assert.equal(s.sharedRelationCount,p.sharedRelations.length);assert.equal(s.contactCount,p.contacts.length);
     assert.deepEqual(s.sharedHelpers.map(h=>h.helperId),p.sharedHelpers.map(h=>h.id));
     const rescues=p.rescues.map(key);
     for(let l=0;l<p.sharedHelpers.length;l++){
      const h=p.sharedHelpers[l],v=s.sharedHelpers[l];assert.deepEqual(v.routeRefs,h.refs);
      assert.equal(v.rescueCount,h.refs.filter(r=>rescues.includes(key(r))).length);assert.equal(v.supportShared,h.refs.some(r=>key(r)===key(p.support)));assert.equal(v.independentSupplyConfirmed,null);
     }
     const rs=p.sharedHelpers.some(h=>h.refs.filter(r=>rescues.includes(key(r))).length>=2),ss=p.sharedHelpers.some(h=>h.refs.some(r=>key(r)===key(p.support))&&h.refs.some(r=>rescues.includes(key(r))));
     assert.equal(s.multiRescueHelperShared,rs);assert.equal(s.supportRescueHelperShared,ss);shared+=Number(rs);supportShared+=Number(ss);
    }
    assert.equal(m.multiRescueSharedSampleCount,shared);assert.equal(m.supportRescueSharedSampleCount,supportShared);
    if(x.threatCount>=2){if(mode==='observed'){totals.multiSamples+=a.samples.length;totals.multiShared+=shared;totals.multiSupportShared+=supportShared;}else totals.multiSupportedSamples+=a.samples.length;}
   }
  }
 };
 compare(o.partial,owner(saju));
 for(let i=0;i<12;i++){
  const s=getSaju({...birth,hh:i*2,mm:0});for(const k of ['year','month','day'])assert.deepEqual(s.pillars[k],saju.pillars[k]);
  assert.equal(o.completions[i].branch,s.pillars.hour.branch);compare(o.completions[i].candidates,owner(s));
 }
 console.log(JSON.stringify(totals));
});
test('all observed samples is not all allocations under a truncated search',()=>{
 const s=getSaju({...dates[0],hh:8,mm:0}),j=owner(s).find(j=>j.candidateId==='projected:을');
 const m=summarize(j).modes.observed;assert.equal(m.multiRescueSharing,'all-enumerated-allocations');
 const a=j.search.observed.allocationReview;a.exhaustive=false;a.status='search-incomplete';a.stopReason='sample-budget';
 assert.equal(summarize(j).modes.observed.multiRescueSharing,'all-observed-samples');
 a.samples[0].sharedHelpers[0].refs.push({ruleId:'foreign',witnessId:'foreign'});assert.throws(()=>summarize(j),/Invalid/);
 assert.throws(()=>run({saju:s,birthBasis:'verified-chart'}),/Verified fixed three pillars/);
});
