import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {listPatternLiterature} from 'saju-kit/service';
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const manifest=read('./v41-capability-inventory.json'),pkg=read('../../package.json');
const spec=id=>id==='.'?pkg.name:pkg.name+id.slice(1);
test('all package exports resolve and retain exact inventory baseline',async()=>{
 assert.deepEqual(Object.keys(pkg.exports).sort(),Object.keys(manifest.entrypoints).sort());
 let symbols=0;const unique=new Set(),modules={};
 for(const [id,expected] of Object.entries(manifest.entrypoints)){
 const actual=await import(spec(id));modules[id]=actual;
 assert.equal(pkg.exports[id].import,expected.import);assert.equal(pkg.exports[id].types,expected.types);
 assert.deepEqual(Object.keys(actual).sort(),expected.symbols,id);
 for(const name of expected.symbols){symbols++;unique.add(name);}
 }
 const service=modules['./service'];
 const functions=Object.keys(service).filter(k=>typeof service[k]==='function').sort();
 const grouped=Object.values(manifest.serviceFunctionGroups).flat();
 assert.equal(new Set(grouped).size,grouped.length);
 assert.deepEqual(grouped.sort(),functions);
 for(const cap of manifest.capabilities){
 assert.ok(cap.limit);for(const api of cap.apis)assert.equal(typeof modules[cap.entrypoint][api],'function',cap.id+'/'+api);
 }
 assert.equal(new Set(manifest.capabilities.map(c=>c.id)).size,manifest.capabilities.length);
 assert.equal(listPatternLiterature().length,55);
 console.log('V41_INVENTORY '+JSON.stringify({entrypoints:Object.keys(modules).length,symbols,distinctSymbolNames:unique.size,serviceSymbols:Object.keys(service).length,serviceFunctions:functions.length,capabilities:manifest.capabilities.length,core:manifest.capabilities.filter(c=>c.integration==='core').length,optional:manifest.capabilities.filter(c=>c.integration==='optional').length,separate:manifest.capabilities.filter(c=>c.integration==='separate').length,namedPatterns:55}));
});
