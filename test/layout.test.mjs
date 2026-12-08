import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compareInventory,auditLayout,layoutIsClean,isTestLikeFilename} from '../scripts/lib/project-layout.mjs';

test('the root README leaves feature versions and API entries to the API guide',()=>{
 const readme=readFileSync(new URL('../README.md',import.meta.url),'utf8');
 const version=/\bV\d+(?:[.-]\d+)*[A-Z]?\b/i;
 const apiName=/`(?:analyze|project|select|list|get)[A-Z]\w*`/;
 const entries=readme.split(/\r?\n/).flatMap((line,index)=>{
  const heading=/^\s*#{1,6}\s+/.test(line);
  const versionNote=/^\s*(?:[-*]\s+)?\*{0,2}V\d+(?:[.-]\d+)*[A-Z]?\s*[:：]/i.test(line);
  return (heading&&version.test(line))||versionNote||apiName.test(line)?[`${index+1}: ${line}`]:[];
 });
 assert.deepEqual(entries,[],'Document feature versions and API entries in docs/API.md or their linked contracts.');
});

test('layout inventory distinguishes unlisted, missing and multiply owned files',()=>{
 assert.deepEqual(compareInventory(['a','b','c'],['a','a','b','d']),{unlisted:['c'],missing:['d'],duplicates:['a']});
 assert.deepEqual(compareInventory(['a','b'],['b','a']),{unlisted:[],missing:[],duplicates:[]});
});
test('all native test entries, canonical documents and frozen fixture paths are catalogued exactly once',()=>{
 for(const path of ['scripts/test-domain.mjs','scripts/lib/test-domains.mjs','scripts/example.test.mjs','src/demo-spec.js','test.js'])assert.equal(isTestLikeFilename(path),true,path);
 for(const path of ['scripts/run-domain.mjs','scripts/lib/domain-manifest.mjs','scripts/audit-layout.mjs'])assert.equal(isTestLikeFilename(path),false,path);
 const report=auditLayout();
 assert.deepEqual(report.unexpectedTestEntries,[]);
 assert.equal(layoutIsClean(report),true,JSON.stringify(report,null,2));
 assert.ok(report.counts.testFiles>0);
});
