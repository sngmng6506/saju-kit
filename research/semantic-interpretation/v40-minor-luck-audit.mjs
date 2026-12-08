import assert from 'node:assert/strict';
import {analyzeMinorLuck,MINOR_LUCK_VERSION,lookupNayin} from 'saju-kit/service';
import {getSaju} from '../../src/core/calendar.js';
import {pillarFromIndex,STEMS} from '../../src/core/ganji.js';
const n={charts:0,rows:0,restricted:0,partial:0,differences:0};
for(let i=0;i<60;i++){const birth={y:1990+(i*17)%35,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:0},c=getSaju(birth);
for(const gender of ['남','여'])for(const age of [1,2,60,61,120]){
 const input={birth,birthBasis:'verified-chart',gender,age,policy:MINOR_LUCK_VERSION},r=analyzeMinorLuck(input),[a,b]=r.views;
 assert.deepEqual(a.pillar,pillarFromIndex((gender==='남'?2:8)+(gender==='남'?1:-1)*(age-1)));
 const forward=(STEMS.indexOf(c.pillars.year.stem)%2===0)===(gender==='남');
 assert.deepEqual(b.pillar,pillarFromIndex(lookupNayin(c.pillars.hour).index+(forward?1:-1)*age));
 assert.equal(a.contacts.length,4);assert.equal(b.contacts.length,4);assert.ok(r.views.every(v=>v.selected===null));n.rows+=2;n.differences+=Number(a.pillar.text!==b.pillar.text);
 }n.charts++;assert.deepEqual(analyzeMinorLuck({birth,birthBasis:'provisional-chart',age:1,policy:MINOR_LUCK_VERSION}).views,[]);n.restricted++;
}
const p=analyzeMinorLuck({birth:{y:1991,m:7,d:12},birthBasis:'verified-chart',gender:'남',age:1,policy:MINOR_LUCK_VERSION});assert.equal(p.status,'partial');assert.equal(p.views[1].pillar,null);n.partial++;
assert.equal(analyzeMinorLuck({birth:{y:1991,m:7,d:12},birthBasis:'verified-chart',age:1,policy:MINOR_LUCK_VERSION}).status,'unavailable');
console.log('V40_MINOR_LUCK '+JSON.stringify(n));
