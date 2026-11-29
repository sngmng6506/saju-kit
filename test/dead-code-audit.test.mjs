import test from 'node:test';
import assert from 'node:assert/strict';
import { scanSymbols,auditDeadCode,classifyUnreachable } from '../scripts/audit-dead-code.mjs';

test('symbol audit separates unreferenced locals from external research references',()=>{
 const sources={
  'src/core/example.js':"import { unusedImport, used } from './other.js';\nfunction unusedFunction(){}\nconst unusedValue=1;\nexport function researchOnly(){return used;}\nexport function unresolvedExport(){}\nexport function publicFunction(){return 1;}\n",
  'src/index.js':"export { publicFunction } from './core/example.js';\n",
 };
 const result=scanSymbols(sources,{'scripts/research.mjs':"import { researchOnly } from '../src/core/example.js';\nresearchOnly();"});
 assert.deepEqual(result.localCandidates.map(x=>x.name).sort(),['unusedFunction','unusedImport','unusedValue']);
 assert.deepEqual(result.exportCandidates.map(x=>[x.name,x.classification]),[['researchOnly','research-or-test-reference'],['unresolvedExport','unresolved-export']]);
 assert.deepEqual(result.exportCandidates[0].references,['scripts/research.mjs']);
});
test('runtime reachability audit separates compatibility shims from implementation files',()=>{
 const r=auditDeadCode();
 assert.ok(r.compatibility.totalShims>0);
 assert.ok(r.compatibility.unreachableCompatibility.length>0);
 assert.deepEqual(r.compatibility.unclassifiedNonShims,[]);
 for(const path of ['src/features/pattern/outcome-frontier-constraints.js','src/features/pattern/outcome-root-evidence-contract.js']){
  assert.ok(r.compatibility.researchReferencedNonShims.includes(path),path);
  assert.ok(r.compatibility.researchImportRoots[path]?.length,path);
 }
 assert.deepEqual(r.compatibility.unreachableNonShims.slice().sort(),
  [...r.compatibility.researchReferencedNonShims,...r.compatibility.unclassifiedNonShims].sort());
 assert.deepEqual(r.architecture.missing,[]);
 assert.deepEqual(r.architecture.violations,[]);
 assert.deepEqual(r.architecture.cycles,[]);
 for(const name of ['analyzeMultihopInteraction','evaluateBalanceRoutes']){
  const c=r.exportCandidates.find(x=>x.name===name);
  assert.ok(c?.references.some(p=>p.startsWith('scripts/')),name);
 }
});

test('research import classification preserves raw reachability and does not hide unreferenced implementations',()=>{
 const graph={'src/index.js':[],'src/research.js':['src/dependency.js'],'src/dependency.js':['src/research.js'],'src/orphan.js':[],'src/test-only.js':[],'src/shim.js':[]};
 const r=classifyUnreachable({graph,unreachableFromRoot:Object.keys(graph).slice(1)},['src/shim.js'],{
  'scripts/lib/research.mjs':"import { helper } from '../../src/research.js';",
  'scripts/mention.mjs':"const name = 'src/orphan.js';",
  'test/only.test.mjs':"import '../src/test-only.js';",
  'docs/reference.md':"import '../src/orphan.js';"
 });
 assert.deepEqual(r.unreachableNonShims,['src/research.js','src/dependency.js','src/orphan.js','src/test-only.js']);
 assert.deepEqual(r.researchReferencedNonShims,['src/research.js','src/dependency.js']);
 assert.deepEqual(r.unclassifiedNonShims,['src/orphan.js','src/test-only.js']);
 assert.deepEqual(r.unreachableCompatibility,['src/shim.js']);
 assert.deepEqual(r.researchImportRoots,{'src/research.js':['scripts/lib/research.mjs']});
});
