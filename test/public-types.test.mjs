import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as api from '../src/index.js';
test('package types cover every root runtime export without inventing values',()=>{
 const p=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
 assert.equal(p.types,'./types/index.d.ts');
 assert.equal(p.exports['.'].import,'./src/index.js');
 assert.equal(p.exports['.'].types,p.types);
 assert.ok(p.files.includes('types'));
 assert.ok(p.files.includes('src'));
 const body=readFileSync(new URL('../types/index.d.ts',import.meta.url),'utf8');
 const names=[...new Set([...body.matchAll(/^export (?:function|class|const) (\w+)/gm)].map(m=>m[1]))].sort();
 assert.deepEqual(names,Object.keys(api).sort());
 const movement=body.split('export const movementV6:{')[1].split('\n};')[0];
 for(const name of Object.keys(api.movementV6))assert.match(movement,new RegExp('\\b'+name+'\\s*[:(]'),name);
});

test('every narrow entry has the exact runtime value declaration surface',async()=>{
 const p=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
 for(const [key,entry] of Object.entries(p.exports)){
  if(key==='.')continue;
  assert.equal(entry.default,entry.import,key);
  const body=readFileSync(new URL('../'+entry.types.slice(2),import.meta.url),'utf8');
  const names=[
   // Function overload signatures share one runtime export; other duplicates remain errors.
   ...new Set([...body.matchAll(/^export function (\w+)/gm)].map(m=>m[1])),
   ...[...body.matchAll(/^export (?:class|const) (\w+)/gm)].map(m=>m[1]),
   ...[...body.matchAll(/^export\s*\{([^}]+)\}\s*from\s*['"][^'"]+['"];/gm)].flatMap(m=>m[1].split(',').map(n=>n.trim()).filter(Boolean).map(n=>n.split(/\s+as\s+/).at(-1)))
  ];
  assert.equal(new Set(names).size,names.length,key+' duplicate declarations');
  const runtime=await import(p.name+'/'+key.slice(2));
  assert.deepEqual(names.sort(),Object.keys(runtime).sort(),key);
 }
});
test('movement namespace declarations do not invent or omit members',()=>{
 const body=readFileSync(new URL('../types/index.d.ts',import.meta.url),'utf8');
 const movement=body.split('export const movementV6:{')[1].split('\n};')[0];
 // Only top-level members: nested parameter and result fields are not exports.
 const names=[];
 let depth=0,start=0;
 for(let i=0;i<movement.length;i++){
  const ch=movement[i];
  if('{(['.includes(ch))depth++;
  else if('})]'.includes(ch))depth--;
  else if(ch===';'&&depth===0){
   const match=movement.slice(start,i).trim().match(/^(\w+)\s*[:(]/);
   assert.ok(match,'Unsupported movement member declaration');
   names.push(match[1]);start=i+1;
  }
 }
 assert.equal(depth,0);
 assert.equal(movement.slice(start).trim(),'');
 assert.deepEqual([...new Set(names)].sort(),Object.keys(api.movementV6).sort());
});
