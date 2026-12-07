// Research-only reversible identifier normalization and exact duplicate audit.
// Never remove evidence based on semantic similarity.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
const dir=process.argv[2]??'out/v22';
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
const rows=[];
for(const file of readdirSync(dir).filter(f=>f.endsWith('.v21.json'))){
 const p=JSON.parse(readFileSync(dir+'/'+file)),counts=new Map(),fields=Object.fromEntries(Object.entries(p).map(([k,v])=>[k,bytes(v)]));
 function visit(x,path){
  if(Array.isArray(x)){for(let i=0;i<x.length;i++)visit(x[i],path+'.'+i);return;}
  if(x&&typeof x==='object'){const key=JSON.stringify(x);if(key.length>=80){const a=counts.get(key)??[];a.push(path);counts.set(key,a);}for(const [k,v] of Object.entries(x))visit(v,path+'.'+k);}
 }
 visit(p,'$');
 const duplicates=[...counts].filter(([k,v])=>v.length>1).map(([k,v])=>({bytes:Buffer.byteLength(k),count:v.length,paths:v.slice(0,4)})).sort((a,b)=>b.bytes*(b.count-1)-a.bytes*(a.count-1));
 // Candidate and witness identities are opaque strings. Only replace exact
 // matches to declared identifiers, not arbitrary substrings or human text.
 const ids=[...new Set([...p.routes.map(x=>x.id),...p.objectives.map(x=>x.id),...p.units.map(x=>x.id)].filter(x=>typeof x==='string'))];
 const prefix='@ref:';const serialized=JSON.stringify(p);
 if(serialized.includes(prefix))throw Error('reserved reference collision');
 const encode=new Map(ids.map((x,i)=>[x,prefix+i])),decode=new Map([...encode].map(([k,v])=>[v,k]));
 function transform(x,map){
  if(typeof x==='string')return map.get(x)??x;
  if(Array.isArray(x))return x.map(v=>transform(v,map));
  if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).map(([k,v])=>[map.get(k)??k,transform(v,map)]));
  return x;
 }
 const normalized={dictionary:Object.fromEntries(decode),packet:transform(p,encode)};
 assert.deepEqual(transform(normalized.packet,decode),p);
 const omissions=[];
 if(p.methodReview){
  assert.deepEqual(p.methodReview.nativePreference,p.judgment.useful??null);omissions.push('methodReview.nativePreference exact alias of judgment.useful');
 }
 if(p.conditions.every(c=>JSON.stringify(c.condition)===JSON.stringify(p.routes.find(r=>r.id===c.routeId)?.conditions[c.index])))omissions.push('conditions duplicate route condition values; status/index must remain');
 const row={id:file.slice(0,-9),bytes:bytes(p),normalizedBytes:bytes(normalized),fields,duplicateObjectClasses:duplicates.length,topDuplicates:duplicates.slice(0,5),exactAliasCandidates:omissions};
 rows.push(row);console.log('V22_AUDIT '+JSON.stringify(row));
}
writeFileSync(dir+'/structure-audit.json',JSON.stringify(rows,null,2));
console.log('V22_AUDIT_TOTAL '+JSON.stringify({cases:rows.length,bytes:rows.reduce((n,r)=>n+r.bytes,0),normalizedBytes:rows.reduce((n,r)=>n+r.normalizedBytes,0),fieldTotals:Object.fromEntries([...new Set(rows.flatMap(r=>Object.keys(r.fields)))].map(k=>[k,rows.reduce((n,r)=>n+(r.fields[k]??0),0)]))}));
