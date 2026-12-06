import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from '../../src/index.js';
import {analyzeHourWitnessResearch} from './hour-witness-v1.mjs';
import {analyzeHourRescueCoverageResearch as run,summarizeRescueCoverage as summarize} from './hour-rescue-coverage-v1.mjs';
const row=(kind,sig,target,indices,partialObserved=false)=>({identity:['c','f',kind,[sig],target===null?null:[target]],observedCount:indices.length,variants:[{branchIndices:indices}],partialObserved,effective:null,selectionAuthority:false});
test('alternative rotation differs from fixed route and excludes threat-absent hours',()=>{
 const d=row('damage','t',null,[0,1,2,3]),a=row('rescue','a','t',[0,1]),b=row('rescue','b','t',[2,3]);
 const [x]=summarize({rows:[d,a,b]});assert.equal(x.coverage,'rotating-alternatives');assert.deepEqual(x.commonAlternativeIdentities,[]);assert.deepEqual(x.coveredBranchIndices,[0,1,2,3]);assert.equal(x.threatAbsentBranchIndices.length,8);assert.equal(x.resolutionConfirmed,null);
 assert.equal(summarize({rows:[d,a]})[0].coverage,'some-threat-completions');
 assert.equal(summarize({rows:[d]})[0].coverage,'no-observed-alternative');
 assert.equal(summarize({rows:[d,row('rescue','a','t',[0,1,2,3])]})[0].coverage,'common-alternative');
 assert.equal(summarize({rows:[row('damage','t',null,[],true)]})[0].coverage,'no-completion-threat');
 assert.throws(()=>summarize({rows:[d,row('rescue','a','t',[4])]}),/Invalid/);
 assert.throws(()=>summarize({rows:[d,row('rescue','a','other',[0])]}),/Invalid/);
 assert.throws(()=>summarize({rows:[d,row('rescue','a','t',[0],true)]}),/Invalid/);
 assert.throws(()=>summarize({rows:[d,d]}),/Invalid/);
});
for(const birth of [{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}])test('native exact-threat coverage '+JSON.stringify(birth),()=>{
 const args={saju:getSaju(birth),birthBasis:'verified-chart'},before=JSON.stringify(args),w=analyzeHourWitnessResearch(args),o=run(args);
 assert.equal(JSON.stringify(args),before);assert.equal(o.selectionAuthority,false);assert.equal(o.effective,null);assert.deepEqual(o.completionBranches,w.completionBranches);
 const counts={},damages=w.rows.filter(r=>r.identity[2]==='damage'),rescues=w.rows.filter(r=>r.identity[2]==='rescue');
 assert.equal(o.threats.length,damages.length);
 const has=(r,i)=>r.variants.some(v=>v.branchIndices.includes(i));
 for(const d of damages){
  const t=o.threats.find(t=>JSON.stringify(t.threatIdentity)===JSON.stringify(d.identity));assert.ok(t);
  const linked=rescues.filter(r=>r.identity[0]===d.identity[0]&&r.identity[1]===d.identity[1]&&JSON.stringify(r.identity[4])===JSON.stringify(d.identity[3]));
  assert.equal(t.alternatives.length,linked.length);assert.equal(t.partialThreatObserved,d.partialObserved);assert.equal(t.partialAlternativeObserved,d.partialObserved?linked.some(r=>r.partialObserved):null);
  const present=[],covered=[],absent=[],uncovered=[];
  for(let i=0;i<12;i++){
   if(!has(d,i)){absent.push(i);assert.ok(linked.every(r=>!has(r,i)));continue;}
   present.push(i);(linked.some(r=>has(r,i))?covered:uncovered).push(i);
  }
  assert.deepEqual(t.threatBranchIndices,present);assert.deepEqual(t.coveredBranchIndices,covered);assert.deepEqual(t.threatAbsentBranchIndices,absent);assert.deepEqual(t.uncoveredBranchIndices,uncovered);
  const stable=linked.filter(r=>present.length&&present.every(i=>has(r,i))).map(r=>JSON.stringify(r.identity)).sort();
  assert.deepEqual(t.commonAlternativeIdentities.map(r=>JSON.stringify(r)).sort(),stable);
  assert.equal(t.coverage,!present.length?'no-completion-threat':!covered.length?'no-observed-alternative':uncovered.length?'some-threat-completions':stable.length?'common-alternative':'rotating-alternatives');
  assert.equal(t.resolutionConfirmed,null);assert.equal(t.selectionAuthority,false);
  counts[t.coverage]=(counts[t.coverage]??0)+1;
 }
 console.log(JSON.stringify({birth,threats:damages.length,alternatives:rescues.length,counts,bytes:Buffer.byteLength(JSON.stringify(o))}));
});
