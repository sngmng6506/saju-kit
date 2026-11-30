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
