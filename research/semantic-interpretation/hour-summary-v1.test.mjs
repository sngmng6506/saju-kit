import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from '../../src/index.js';
import {analyzeHourBundleResearch} from './hour-analysis-v1.mjs';
import {summarizeHourBundleResearch as summarize,analyzeHourSummaryResearch as run} from './hour-summary-v1.mjs';
import {gzipSync} from 'node:zlib';
const args=b=>({saju:getSaju(b),birthBasis:'verified-chart'});
const dates=[{y:1991,m:7,d:12},{y:1996,m:2,d:11}];
function expected(rows,p,inv){return {rows:rows.length,partialObserved:rows.filter(p).length,allCompletions:rows.filter(r=>r.presence==='all-completions').length,someCompletions:rows.filter(r=>r.presence==='some-completions').length,partialOnly:rows.filter(r=>r.presence==='partial-only').length,invariantContext:rows.filter(r=>r[inv]===true).length,varyingContext:rows.filter(r=>r[inv]===false).length};}
const partial=r=>r.partialObserved===true,values=r=>r.partialValues!==null;
for(const b of dates)test('exact summary aggregation '+JSON.stringify(b),()=>{
 const bundle=analyzeHourBundleResearch(args(b)),before=JSON.stringify(bundle),s=summarize(bundle),r=bundle.results,q=s.results;
 assert.equal(s.selectionAuthority,false);assert.equal(s.effective,null);assert.equal(s.detailLevel,'summary-only');assert.deepEqual(s.execution,bundle.execution);assert.deepEqual(s.completionBranches,r.witness.completionBranches);
 assert.deepEqual(q.sensitivity.actions,expected(r.sensitivity.actions,partial,'contextInvariant'));assert.deepEqual(q.sensitivity.killingComparisons,expected(r.sensitivity.killingComparisons,partial,'contextInvariant'));
 assert.deepEqual(q.interpretation.coverage,expected(r.interpretation.rows,values,'typeStateInvariant'));assert.deepEqual(q.witness.coverage,expected(r.witness.rows,partial,'contextInvariant'));
 for(const [k,v] of Object.entries(q.interpretation.byType))assert.deepEqual(v,expected(r.interpretation.rows.filter(x=>x.identity[0]===k),values,'typeStateInvariant'));
 for(const [k,v] of Object.entries(q.witness.byKind))assert.deepEqual(v,expected(r.witness.rows.filter(x=>x.identity[2]===k),partial,'contextInvariant'));
 assert.equal(Object.values(q.interpretation.byType).reduce((n,x)=>n+x.rows,0),r.interpretation.rows.length);assert.equal(Object.values(q.witness.byKind).reduce((n,x)=>n+x.rows,0),r.witness.rows.length);
 assert.deepEqual(q.interpretation.partial,r.interpretation.partial);assert.deepEqual(q.interpretation.completions,r.interpretation.completions);assert.equal(q.interpretation.selectedPattern,null);assert.equal(q.interpretation.usefulElement,null);
 assert.equal(q.rescueCoverage.threats,r.rescueCoverage.threats.length);assert.equal(q.rescueCoverage.partialThreats,r.rescueCoverage.threats.filter(t=>t.partialThreatObserved).length);assert.equal(q.rescueCoverage.partialWithAlternative,r.rescueCoverage.threats.filter(t=>t.partialAlternativeObserved===true).length);
 for(const [k,v] of Object.entries(q.rescueCoverage.byCoverage))assert.equal(v,r.rescueCoverage.threats.filter(t=>t.coverage===k).length);
 assert.equal(Object.values(q.rescueCoverage.byCoverage).reduce((n,x)=>n+x,0),r.rescueCoverage.threats.length);
 const check=(a,b)=>assert.deepEqual(a,b.map(c=>({...c,selectionAuthority:undefined,modes:c.modes?Object.fromEntries(Object.entries(c.modes).map(([k,{samples,...rest}])=>[k,rest])):null})).map(({selectionAuthority,...x})=>x));
 check(q.jointCoverage.partial,r.jointCoverage.partial);for(let i=0;i<12;i++){assert.equal(q.jointCoverage.completions[i].branch,r.jointCoverage.completions[i].branch);check(q.jointCoverage.completions[i].candidates,r.jointCoverage.completions[i].candidates);}
 const json=JSON.stringify(s);assert.ok(Buffer.byteLength(json)<Buffer.byteLength(before));console.log(JSON.stringify({birth:b,detailBytes:Buffer.byteLength(before),summaryBytes:Buffer.byteLength(json),detailGzip:gzipSync(before).length,summaryGzip:gzipSync(json).length}));
 s.completionBranches[0]='changed';q.interpretation.completions[0].familyHypothesis='changed';assert.equal(JSON.stringify(bundle),before);
});
test('summary subset does not add synthesis or expose omitted witness',()=>{
 const s=run({...args(dates[0]),modules:['rescueCoverage','jointCoverage']});assert.deepEqual(Object.keys(s.results),['rescueCoverage','jointCoverage']);assert.deepEqual(s.execution,{patternBuilds:13,synthesisBuilds:0});assert.equal(s.selectionAuthority,false);
});
test('reject foreign version and promoted authority',()=>{
 assert.throws(()=>summarize({version:'foreign'}),/Invalid hour bundle/);
 assert.throws(()=>summarize({version:'hour-analysis-research-v1',scope:'fixed-three-pillar-structural-completions',selectionAuthority:true,effective:null,results:{}}),/Invalid hour bundle/);
 assert.throws(()=>run({...args(dates[0]),modules:Array(1)}),/Invalid hour research modules/);
});
