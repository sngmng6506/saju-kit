import assert from 'node:assert/strict';
import {lookupNayin,analyzeNayinTaiyuan,NAYIN_TAIYUAN_VERSION} from '../../src/features/auxiliary/nayin-taiyuan-v1.js';
import {pillarFromIndex,STEMS,BRANCHES} from '../../src/core/ganji.js';
import {getSaju} from '../../src/core/calendar.js';
const expected='metal fire wood earth metal fire water earth metal wood water earth fire wood water metal fire wood earth metal fire water earth metal wood water earth fire wood water'.split(' ');
const n={cycle:0,charts:0,restricted:0,retroAvailable:0,retroUnavailable:0,different:0,partial:0};
for(let i=0;i<60;i++){const v=lookupNayin(pillarFromIndex(i));assert.equal(v.index,i);assert.equal(v.element,expected[Math.floor(i/2)]);assert.equal(v.hanja,lookupNayin(pillarFromIndex(i^1)).hanja);n.cycle++;}
assert.equal(new Set(Array.from({length:60},(_,i)=>lookupNayin(pillarFromIndex(i)).hanja)).size,30);
assert.throws(()=>lookupNayin({stem:'갑',branch:'축',text:'갑축'}));
for(let i=0;i<120;i++){
 const birth={y:1970+(i*17)%55,m:1+(i*7)%12,d:2+(i*11)%25,hh:12,mm:0},input={birth,birthBasis:'verified-chart',policy:NAYIN_TAIYUAN_VERSION};
 const r=analyzeNayinTaiyuan(input),c=getSaju(birth);assert.equal(r.pillars.length,c.pillars.hour?4:3);assert.equal(r.relations.length,c.pillars.hour?6:3);n.partial+=Number(!c.pillars.hour);
 const [a,b]=r.taiyuan;assert.equal(STEMS.indexOf(a.pillar.stem),(STEMS.indexOf(c.pillars.month.stem)+1)%10);assert.equal(BRANCHES.indexOf(a.pillar.branch),(BRANCHES.indexOf(c.pillars.month.branch)+3)%12);
 assert.equal((Date.UTC(b.date.y,b.date.m-1,b.date.d)-Date.UTC(birth.y,birth.m-1,birth.d))/86400000,-300);
 if(b.pillar){assert.deepEqual(b.pillar,getSaju(b.date).pillars.month);n.retroAvailable++;n.different+=Number(a.pillar.text!==b.pillar.text);}else{assert.ok(b.reason);n.retroUnavailable++;}
 assert.ok(r.taiyuan.every(x=>x.selected===null));n.charts++;
 if(i<60){const q=analyzeNayinTaiyuan({...input,birthBasis:'provisional-chart'});assert.deepEqual(q.taiyuan,[]);n.restricted++;}
}
const p=analyzeNayinTaiyuan({birth:{y:1991,m:7,d:12},birthBasis:'verified-chart',policy:NAYIN_TAIYUAN_VERSION});assert.equal(p.status,'partial');assert.equal(p.pillars.length,3);n.partial++;
console.log('V40_NAYIN_TAIYUAN '+JSON.stringify(n));
