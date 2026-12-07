import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeChartPairMatrix,CHART_PAIR_MATRIX_VERSION} from '../../src/features/compatibility/chart-pair-matrix-v1.js';
import {tenGodForStem} from '../../src/core/natal.js';
import {elementRelation} from '../../src/core/elements.js';
const left={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart'},right={birth:{y:1995,m:11,d:17,hh:16,mm:0},birthBasis:'verified-chart'};
const run=(l=left,r=right)=>analyzeChartPairMatrix({left:l,right:r,policy:CHART_PAIR_MATRIX_VERSION});
test('cross product exact identities and two directional labels',()=>{
 const x=run(),a=new Map(x.actors.map(a=>[a.id,a]));
 assert.equal(a.size,x.actors.length);
 assert.equal(x.pairs.length,x.actors.filter(a=>a.side==='left').length*x.actors.filter(a=>a.side==='right').length);
 for(const p of x.pairs){const l=a.get(p.leftActorId),r=a.get(p.rightActorId);assert.equal(l.side,'left');assert.equal(r.side,'right');assert.equal(p.leftRelativeTenGod,tenGodForStem(l.stem,r.stem));assert.equal(p.rightRelativeTenGod,tenGodForStem(r.stem,l.stem));assert.deepEqual(p.elementRelation,elementRelation(l.element,r.element));assert.equal(p.effective,null);}
 assert.equal(x.references.length,8);
 assert.ok(x.references.every(r=>r.pairIds.every(id=>x.pairs.some(p=>p.id===id&&p[r.side+'ActorId']===r.anchorId))));
});
test('swapping charts reverses labels and elemental direction; same birth remains separate',()=>{
 const a=run(),b=run(right,left),swap=id=>id.startsWith('left:')?'right:'+id.slice(5):'left:'+id.slice(6);
 for(const p of a.pairs){const q=b.pairs.find(q=>q.leftActorId===swap(p.rightActorId)&&q.rightActorId===swap(p.leftActorId));assert.equal(q.leftRelativeTenGod,p.rightRelativeTenGod);assert.equal(q.rightRelativeTenGod,p.leftRelativeTenGod);assert.equal(q.elementRelation.type,p.elementRelation.type);assert.equal(q.elementRelation.direction,({'left-to-right':'right-to-left','right-to-left':'left-to-right',none:'none'})[p.elementRelation.direction]);}
 const c=run(left,left);assert.ok(c.pairs.every(p=>p.leftActorId!==p.rightActorId));
});
test('partial and provisional charts preserve scope and missing actors',()=>{
 const x=run({...left,birth:{y:2000,m:2,d:9}});assert.equal(x.status,'partial');assert.equal(x.references.find(r=>r.side==='left'&&r.position==='hour').available,false);
 assert.ok(x.actors.every(a=>a.side!=='left'||a.position!=='hour'));
 const y=run({...left,birthBasis:'provisional-chart'});assert.equal(y.status,'restricted');assert.deepEqual(y.pairs,[]);assert.equal(y.compatibilityScore,null);
 assert.throws(()=>analyzeChartPairMatrix({left,right}));
});
