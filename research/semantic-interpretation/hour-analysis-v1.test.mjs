import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {getSaju} from '../../src/index.js';
import {analyzeHourBundleResearch as run} from './hour-analysis-v1.mjs';

// Exact JSON digests captured by executing the five unmodified wrappers at
// 91517d2. This tests the previous contracts, not only shared new code.
const fixtures=[
 [{y:1991,m:7,d:12},{sensitivity:'cf9fe8c545c8889e190fdcf1d2cd8094de191edd257b8e9405f3745b0b0443b7',interpretation:'8cc1724678fd55f23895a56b43a18d2e52f4d64a3de96c50e3351c20bf184f19',witness:'a253caca1a81f33de2eecf50f84ec158d897e842d7d62980e17415b02904d3c0',rescueCoverage:'ddc4f2b213f287d6fa5e68fdde2028f187483634933db501b65b04c453f0b975',jointCoverage:'569fb129ba08f0cb262e79cc59e027f4ad356bd49a4f1050ec124ff2ef679973'}],
 [{y:1996,m:2,d:11},{sensitivity:'b1e4b271a52a13e1cf325cf50a55729062f97c7f34a3c3b385326bed9f7feb1d',interpretation:'5d88d1f86f125ea4aac0d3cc49888d27f46916a89a704bb3092142c525a03828',witness:'f334453dfa3802680490064596d931b200a19de76454fd3e2a81ff3affa778d7',rescueCoverage:'e7f39445b97ea46bd429dc46490d39b7500036ae6af888e4698efa7184e5e3d3',jointCoverage:'dde0db76d4ddb0dfa33e82559e39527a515c26ebd279b0f06c734937a1718124'}]
];
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const args=birth=>({saju:getSaju(birth),birthBasis:'verified-chart'});
for(const [birth,expected] of fixtures)test('pre-refactor result parity '+JSON.stringify(birth),()=>{
 const input=args(birth),before=JSON.stringify(input),o=run(input);
 assert.deepEqual(o.execution,{patternBuilds:13,synthesisBuilds:13});
 assert.equal(o.selectionAuthority,false);assert.equal(o.effective,null);
 assert.deepEqual(Object.keys(o.results),Object.keys(expected));
 for(const [id,hash] of Object.entries(expected))assert.equal(digest(o.results[id]),hash,id);
 assert.equal(JSON.stringify(input),before);
 // The derived rescue view must not alias mutable witness output.
 const witnessDigest=digest(o.results.witness),threat=o.results.rescueCoverage.threats[0];
 assert.ok(threat);threat.threatIdentity.push('mutation');
 assert.equal(digest(o.results.witness),witnessDigest);
});
test('requested modules only; rescue dependency reused without synthesis',()=>{
 const [birth,expected]=fixtures[0],o=run({...args(birth),modules:['jointCoverage','rescueCoverage']});
 assert.deepEqual(o.execution,{patternBuilds:13,synthesisBuilds:0});
 assert.deepEqual(Object.keys(o.results),['rescueCoverage','jointCoverage']);
 for(const id of Object.keys(o.results))assert.equal(digest(o.results[id]),expected[id]);
});
test('invalid input and module selection rejected',()=>{
 const input=args(fixtures[0][0]);
 for(const modules of [[],Array(1),['witness','witness'],['foreign'],'witness',null])assert.throws(()=>run({...input,modules}),/Invalid hour research modules/);
 assert.throws(()=>run({...input,birthBasis:'provisional-chart'}),/Verified fixed three pillars/);
 assert.throws(()=>run(args({...fixtures[0][0],hh:12,mm:0})),/Verified fixed three pillars/);
 assert.throws(()=>run());
});
