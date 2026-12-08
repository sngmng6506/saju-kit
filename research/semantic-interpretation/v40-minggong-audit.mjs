import assert from 'node:assert/strict';
import {palaceFromMonthHour,analyzeMinggongShengong,MINGGONG_SHENGONG_VERSION} from '../../src/features/auxiliary/minggong-shengong-v1.js';
import {STEMS,BRANCHES} from '../../src/core/ganji.js';
import {lookupNayin} from '../../src/features/auxiliary/nayin-taiyuan-v1.js';
import {getSaju} from '../../src/core/calendar.js';
const n={combinations:0,charts:0,restricted:0,calendarPartial:0,monthDifferences:0,leap:0};
assert.equal(palaceFromMonthHour('갑',3,'술','ming').text,'정묘');
for(const y of STEMS)for(let m=1;m<=12;m++)for(let h=0;h<12;h++){
 for(const kind of ['ming','shen']){
 const start=kind==='ming'?(12-(m-1))%12:m-1,step=kind==='ming'?1:-1,target=kind==='ming'?3:9;
 let pos=start,clock=h;while(clock!==target){pos=(pos+step+12)%12;clock=(clock+step+12)%12;}
 const p=palaceFromMonthHour(y,m,BRANCHES[h],kind);assert.equal(p.branch,BRANCHES[pos]);assert.ok(lookupNayin(p));n.combinations++;
 }}
for(let i=0;i<120;i++){
 const birth={y:1990+(i*17)%35,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:0},input={birth,birthBasis:'verified-chart',policy:MINGGONG_SHENGONG_VERSION},c=getSaju(birth),r=analyzeMinggongShengong(input);
 if(!c.pillars.hour){assert.equal(r.status,'restricted');n.calendarPartial++;continue;}
 assert.equal(r.views.length,2);assert.equal(r.views[1].monthOrdinal,c.lunar.month);assert.ok(r.views.every(v=>v.selected===null));n.charts++;n.monthDifferences+=Number(r.views[0].monthOrdinal!==r.views[1].monthOrdinal);n.leap+=Number(c.lunar.leap);
 if(i<60){assert.deepEqual(analyzeMinggongShengong({...input,birthBasis:'provisional-chart'}).views,[]);n.restricted++;}
}
assert.equal(analyzeMinggongShengong({birth:{y:1991,m:7,d:12},birthBasis:'verified-chart',policy:MINGGONG_SHENGONG_VERSION}).status,'restricted');
console.log('V40_MINGGONG '+JSON.stringify(n));
