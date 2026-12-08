import assert from 'node:assert/strict';
import {observeDitiansuiTendency} from './ditiansui-tendency-v1.mjs';
const counts={charts:0,restricted:0,comparisons:0,frontier:0,uniqueFrontier:0,multipleElements:0,hiddenOnly:0,actions:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60};
 const r=observeDitiansuiTendency({birth,birthBasis:'verified-chart'});
 assert.equal(r.actors.length,4);assert.equal(r.comparisons.length,6);
 const dominates=(a,b)=>Object.keys(a.profile.axes).every(k=>Number(a.profile.axes[k])>=Number(b.profile.axes[k]))&&Object.keys(a.profile.axes).some(k=>a.profile.axes[k]&&!b.profile.axes[k]);
 assert.deepEqual(r.frontierIds,r.actors.filter(a=>!r.actors.some(b=>dominates(b,a))).map(a=>a.id));
 for(const a of r.tendencies){assert.equal(a.orientations.length,5);assert.equal(new Set(a.orientations.map(x=>x.orientation)).size,5);assert.ok(a.orientations.every(x=>x.favorability===null));assert.deepEqual(a.incomingGenerationIds,r.actions.filter(e=>e.to===a.actorId&&e.kind==='generate').map(e=>e.id));assert.deepEqual(a.incomingControlIds,r.actions.filter(e=>e.to===a.actorId&&e.kind==='control').map(e=>e.id));}
 counts.charts++;counts.comparisons+=r.comparisons.length;counts.frontier+=r.frontierIds.length;counts.uniqueFrontier+=Number(r.frontierIds.length===1);counts.multipleElements+=Number(new Set(r.tendencies.map(a=>a.element)).size>1);counts.hiddenOnly+=r.elementCoverage.filter(e=>!e.visibleIds.length&&e.hiddenIds.length).length;counts.actions+=r.actions.length;
 const p=observeDitiansuiTendency({birth,birthBasis:'provisional-chart'});assert.deepEqual(p.frontierIds,[]);counts.restricted++;
}
assert.deepEqual(observeDitiansuiTendency({birth:{y:1991,m:7,d:12},birthBasis:'verified-chart'}).frontierIds,[]);
console.log('V39_DITIANSUI '+JSON.stringify(counts));
