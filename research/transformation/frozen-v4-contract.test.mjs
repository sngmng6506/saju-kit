import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {exposedV4,frozenExposureV4,V4_POLICY_CANDIDATE} from './v4-evaluation-contract.mjs';
const json=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const manifest=json('./frozen-v4-source-manifest.json');
test('frozen v4 policy and existing JS source inventory retain exact Git blob identities',()=>{
 assert.equal(manifest.policyCommit,V4_POLICY_CANDIDATE);
 assert.equal(manifest.pass,922);assert.equal(manifest.fail,0);
 assert.ok(manifest.files.some(x=>x.path==='research/transformation/operational-policy-v4.mjs'));
 assert.ok(manifest.files.some(x=>x.path==='research/transformation/wei-competition-policy.mjs'));
 assert.equal(new Set(manifest.files.map(x=>x.path)).size,manifest.files.length);
 for(const f of manifest.files){
  assert.match(f.blob,/^[0-9a-f]{40}$/);
  const buf=readFileSync(new URL('../../'+f.path,import.meta.url));
  const sha=createHash('sha1').update('blob '+buf.length+'\0').update(buf).digest('hex');
  assert.equal(sha,f.blob,f.path);
 }
});
test('frozen exposure reproduces actual verified CI inventory',()=>{
 const archive=json('./frozen-v4-exposure.json');
 assert.equal(archive.records,133);assert.equal(archive.uniqueCharts,81);
 assert.deepEqual(frozenExposureV4(),archive.rows);
 assert.deepEqual(exposedV4(),archive.rows);
});
test('verified replay and candidate replay snapshots are identical',()=>{
 const {source:a,...old}=json('./v4-candidate-exposed-snapshot.json');
 const {source:b,...now}=json('./frozen-v4-exposed-snapshot.json');
 assert.equal(a.suiteConclusion,'failure');assert.equal(b.suiteConclusion,'success');
 assert.deepEqual(now,old);
 assert.equal(now.rows.length,52);
});
