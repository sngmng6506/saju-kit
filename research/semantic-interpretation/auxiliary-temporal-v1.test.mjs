import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeAuxiliaryTemporal,AUXILIARY_TEMPORAL_VERSION} from '../../src/features/auxiliary/auxiliary-temporal-v1.js';
import {lifeStage} from '../../src/core/root-dynamics.js';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남'};
const run=(extra={})=>analyzeAuxiliaryTemporal({...input,...extra,policy:AUXILIARY_TEMPORAL_VERSION});
test('native layers and four anchors preserve life-stage parity',()=>{
 const a=run();assert.equal(a.layers.length,4);assert.equal(a.stageCells.length,16);
 for(const c of a.stageCells){const anchor=a.transit.actors.find(x=>x.id===c.anchorId),l=a.layers.find(x=>x.id===c.transitLayer);assert.equal(c.stage,lifeStage(anchor.stem,l.pillar.branch));assert.equal(c.effective,null);}
});
test('unique temporal star groups preserve all matching native bases',()=>{
 const a=run(),rules=a.natal.context.shinsal.rules.filter(r=>r.matchField==='branch'&&(r.positions.length===4||r.id==='gongmang'));
 assert.ok(a.starGroups.length);assert.equal(new Set(a.starGroups.map(g=>g.id)).size,a.starGroups.length);
 for(const l of a.layers)for(const r of rules){const g=a.starGroups.find(g=>g.transitLayer===l.id&&g.symbol===r.id);assert.equal(g?.ruleKeys.includes(r.key)??false,r.targets.includes(l.pillar.branch));}
 for(const g of a.starGroups){assert.ok(g.natalGroupIds.every(id=>a.natal.context.shinsal.targetGroups.some(n=>n.id===id&&n.symbol===g.symbol)));assert.equal(g.effective,null);}
});
test('unknown hour and provisional gates retain only available information',()=>{
 const a=run({birth:{y:2000,m:2,d:9}});assert.equal(a.layers.length,3);assert.equal(a.stageCells.length,9);assert.ok(a.arrivalRoles.every(r=>r.elementDirections.length===0));
 const b=run({birthBasis:'provisional-chart'});for(const key of ['layers','stageCells','starGroups','arrivalRoles'])assert.deepEqual(b[key],[]);
});
