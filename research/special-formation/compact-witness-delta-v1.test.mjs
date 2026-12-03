import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {gzipSync} from 'node:zlib';
import {getSaju} from '../../src/index.js';
import {analyzeTemporalWitnessChanges} from './temporal-witness-changes-v1.mjs';
import {encodeCompactWitnessDelta,decodeCompactWitnessDelta} from './compact-witness-delta-v1.mjs';
import {summarizeSamples} from '../../scripts/lib/library-metrics.mjs';

const at=(y,m,d,hh=0,mm=0)=>({y,m,d,hh,mm,timeBasis:'UTC+09:00'});
const target=at(2026,6,16),from=at(2026,6,15,23,59);
const fixtures=[
 {id:'complete-a',birth:{y:1980,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',gender:'남'},
 {id:'complete-b',birth:{y:2000,m:6,d:15,hh:12,mm:0},birthBasis:'verified-chart',gender:'여'},
 {id:'complete-c',birth:{y:1992,m:11,d:12,hh:8,mm:30},birthBasis:'verified-chart',gender:'남'},
 {id:'partial',birth:{y:1980,m:2,d:9},birthBasis:'verified-chart',gender:'남'},
 {id:'provisional',birth:{y:1980,m:2,d:9,hh:12,mm:0},birthBasis:'provisional-chart',gender:'남'}
];
const json=JSON.stringify,copy=x=>JSON.parse(json(x)),rows=[];
let firstPacket;
function roundtrip(source,label,measure=false){
 const original=json(source),packet=encodeCompactWitnessDelta(source),wire=json(packet),parsed=JSON.parse(wire);
 const before=json(parsed),restored=decodeCompactWitnessDelta(parsed);
 assert.equal(json(restored),original,'byte-exact canonical JSON');
 assert.deepEqual(restored,source);assert.equal(json(source),original);assert.equal(json(parsed),before);
 assert.equal(json(encodeCompactWitnessDelta(restored)),wire,'deterministic transport');
 if(measure){
  const enc=[],dec=[];
  for(let i=0;i<10;i++){
   let t=performance.now();const p=encodeCompactWitnessDelta(source);enc.push(performance.now()-t);
   t=performance.now();decodeCompactWitnessDelta(p);dec.push(performance.now()-t);
  }
  rows.push({id:label,sourceBytes:Buffer.byteLength(original),compactBytes:Buffer.byteLength(wire),sourceGzip:gzipSync(original).length,compactGzip:gzipSync(wire).length,
   records:packet.data?.records.length??0,strings:packet.data?.strings.length??0,encodeP50Ms:summarizeSamples(enc).p50Ms,decodeP50Ms:summarizeSamples(dec).p50Ms});
 }
 return packet;
}
for(const f of fixtures)test('baseline '+f.id,()=>{
 const source=analyzeTemporalWitnessChanges({...f,from,to:target});
 const p=roundtrip(source,f.id,true);
 if(f.id==='complete-a')firstPacket=p;
 if(f.id==='provisional')assert.equal(p.data,null);
});
const structural=[
 ['secondary','임진 을사 계사 신유',[1952,2012,2072],5,17],
 ['regulation','무술 을묘 병오 을미',[1958,2018,2078],3,13],
 ['winter','무신 갑자 경오 정축',[1908,1968,2028,2088],12,1]
];
function birthFor([name,pillars,years,month,hour]){
 for(const y of years)for(let k=0;k<40;k++){
  const d=new Date(Date.UTC(y,month-1,1+k)),birth={y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),hh:hour,mm:30};
  if(Object.values(getSaju(birth).pillars).map(p=>p?.text).join(' ')===pillars)return birth;
 }
 throw Error('no calendar fixture '+name);
}
for(const f of structural)test('preserve '+f[0]+' witness scope',()=>{
 const birth=birthFor(f),y=Math.min(2100,birth.y+20),source=analyzeTemporalWitnessChanges({birth,birthBasis:'verified-chart',gender:'남',from:at(y,6,15,23,59),to:at(y,6,16)});
 if(f[0]==='winter')assert.ok(source.delta.contexts.some(c=>c.scope==='exception-auxiliary'));
 else assert.ok(source.delta.contexts.some(c=>c.scope==='anchor-alternative'));
 roundtrip(source,f[0],true);
});
test('same endpoint and no decade',()=>{
 const source=analyzeTemporalWitnessChanges({...fixtures[0],gender:undefined,from:target,to:target});
 assert.deepEqual(source.delta.physical.entered,[]);assert.deepEqual(source.delta.physical.exited,[]);
 roundtrip(source,'same endpoint');
 const restored=decodeCompactWitnessDelta(encodeCompactWitnessDelta(source));
 if(restored.delta.fromContacts.length){restored.delta.fromContacts[0].evidence.changed=true;assert.ok(!restored.delta.toContacts[0].evidence.changed);}
});
test('reject malformed packet/version/index/partition/authority',()=>{
 assert.ok(firstPacket?.data?.records.length);
 for(const mutate of [
  p=>p.version='other',
  p=>p.meta.decisionAuthority=true,
  p=>p.meta.actualForceChange=1,
  p=>p.data.from[0]=-1,
  p=>p.data.to[0]=p.data.records.length,
  p=>p.data.records[0][0]='0',
  p=>p.data.records.push(copy(p.data.records[0])),
  p=>p.data.strings.push(p.data.strings[0]),
  p=>p.data.physical[0].push(p.data.physical[1][0]),
  p=>p.data.contexts[0][4]=[],
  p=>p.data.contexts[0][5][0].push(p.data.records.length),
  p=>p.data.extra=true
 ]){
  const p=copy(firstPacket);mutate(p);assert.throws(()=>decodeCompactWitnessDelta(p),/compact witness delta/);
 }
 const src=decodeCompactWitnessDelta(firstPacket);src.delta.fromContacts[0].effective=true;
 assert.throws(()=>encodeCompactWitnessDelta(src),/contact authority/);
});
test.after(()=>{
 const base=rows.filter(r=>r.id.startsWith('complete')),mean=k=>base.reduce((n,r)=>n+r[k],0)/base.length;
 console.log('D7_COMPACT_TOTALS '+json({rows,summary:Object.fromEntries(['sourceBytes','compactBytes','sourceGzip','compactGzip','encodeP50Ms','decodeP50Ms'].map(k=>[k,mean(k)]))}));
});
