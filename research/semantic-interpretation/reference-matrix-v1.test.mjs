import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeNatalStructure} from '../../src/core/natal.js';
import {analyzeReferenceMatrix,REFERENCE_MATRIX_VERSION} from '../../src/features/reference/reference-matrix-v1.js';
const run=saju=>analyzeReferenceMatrix({saju,policy:REFERENCE_MATRIX_VERSION});
const birth={y:2000,m:2,d:9,hh:12,mm:0};
test('day reference exactly reproduces native ten gods including hidden stems',()=>{
 const saju=getSaju(birth),a=run(saju),n=analyzeNatalStructure({saju}),row=a.references.find(r=>r.position==='day');
 for(const x of a.actors){
  const expected=x.layer==='visible'?n.pillars[x.position].stem.tenGod:n.pillars[x.position].branch.hiddenStems.find(h=>h.stem===x.stem).tenGod;
  assert.equal(row.relations.find(r=>r.targetId===x.id).tenGod,expected);
 }
 assert.equal(new Set(a.actors.map(x=>x.id)).size,a.actors.length);
 assert.ok(a.references.every(r=>r.relations.length===a.actors.length));
});
test('all visible pair relations have reciprocal polarity and direction',()=>{
 const inverse={'비견':'비견','겁재':'겁재','식신':'편인','상관':'정인','편인':'식신','정인':'상관','편재':'편관','정재':'정관','편관':'편재','정관':'정재'};
 for(let i=0;i<10;i++){
  const a=run(getSaju({...birth,d:9+i}));
  for(const r of a.references)for(const t of a.references){
   const x=r.relations.find(v=>v.targetId===t.anchorId),y=t.relations.find(v=>v.targetId===r.anchorId);
   assert.equal(y.tenGod,inverse[x.tenGod]);assert.equal(x.self,r.anchorId===t.anchorId);
   assert.equal(y.elementRelation.type,x.elementRelation.type);
   assert.equal(y.elementRelation.direction,{'left-to-right':'right-to-left','right-to-left':'left-to-right',none:'none'}[x.elementRelation.direction]);
  }
 }
});
test('missing hour is unavailable rather than invented; no policy fallback',()=>{
 const saju=getSaju({y:2000,m:2,d:9}),a=run(saju);
 assert.equal(a.completeHour,false);assert.deepEqual(a.references[3],{position:'hour',available:false,anchorId:null,relations:[]});
 assert.ok(a.actors.every(x=>x.position!=='hour'));assert.throws(()=>analyzeReferenceMatrix({saju}));
});
