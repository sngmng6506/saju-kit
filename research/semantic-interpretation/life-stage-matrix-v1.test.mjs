import test from 'node:test';
import assert from 'node:assert/strict';
import {STEMS,BRANCHES} from '../../src/core/ganji.js';
import {lifeStage,analyzeRootDynamics} from '../../src/core/root-dynamics.js';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeLifeStageMatrix,LIFE_STAGE_MATRIX_VERSION} from '../../src/features/auxiliary/life-stage-matrix-v1.js';
const phases=['장생','목욕','관대','건록','제왕','쇠','병','사','묘','절','태','양'];
// Explicit independent branch-ordered fixtures for the existing convention.
const rows=[
 [1,2,3,4,5,6,7,8,9,10,11,0],
 [6,5,4,3,2,1,0,11,10,9,8,7],
 [10,11,0,1,2,3,4,5,6,7,8,9],
 [9,8,7,6,5,4,3,2,1,0,11,10],
 [10,11,0,1,2,3,4,5,6,7,8,9],
 [9,8,7,6,5,4,3,2,1,0,11,10],
 [7,8,9,10,11,0,1,2,3,4,5,6],
 [0,11,10,9,8,7,6,5,4,3,2,1],
 [4,5,6,7,8,9,10,11,0,1,2,3],
 [3,2,1,0,11,10,9,8,7,6,5,4]
];
test('all 120 native life-stage cells agree with explicit convention fixtures',()=>{
 let count=0;
 for(let i=0;i<10;i++){
  assert.equal(new Set(rows[i]).size,12);
  for(let j=0;j<12;j++){assert.equal(lifeStage(STEMS[i],BRANCHES[j]),phases[rows[i][j]]);count++;}
 }
 assert.equal(count,120);
});
const run=(saju,birthBasis='verified-chart')=>analyzeLifeStageMatrix({saju,birthBasis,policy:LIFE_STAGE_MATRIX_VERSION});
test('matrix parity with native root evidence, exact view references and no duplicate cells',()=>{
 for(let d=1;d<=12;d++){
  const saju=getSaju({y:2000,m:2,d,hh:12,mm:0}),a=run(saju),native=analyzeRootDynamics({saju});
  const cells=a.references.flatMap(r=>r.relations);
  assert.equal(cells.length,16);assert.equal(new Set(cells.map(c=>c.id)).size,16);
  for(const r of a.references)for(const c of r.relations){
   const q=native.roots.find(x=>x.position===r.position).positions.find(x=>x.position===c.targetPosition);
   assert.equal(c.stage,q.stage);assert.equal(c.effective,null);
  }
  assert.deepEqual(a.dayRelative,cells.filter(c=>c.canonical).map(c=>c.id));
  assert.deepEqual(a.ownPillar,cells.filter(c=>c.samePillar).map(c=>c.id));
 }
});
test('missing hour and provisional scope, invalid policy rejected',()=>{
 const saju=getSaju({y:2000,m:2,d:9}),a=run(saju);
 assert.equal(a.status,'partial');assert.equal(a.references.flatMap(r=>r.relations).length,9);
 assert.deepEqual(a.missingPositions,['hour']);assert.equal(a.references[3].available,false);
 assert.equal(a.dayRelative.length,3);assert.equal(a.ownPillar.length,3);
 const b=run(saju,'provisional-chart');assert.equal(b.status,'restricted');assert.deepEqual(b.references,[]);
 assert.throws(()=>analyzeLifeStageMatrix({saju,birthBasis:'verified-chart'}));
});
