import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,getDaeun,movementV6} from '../src/index.js';

test('explicit v6 API does not mutate legacy integer-day contract',()=>{
 const birth={y:1997,m:6,d:28,hh:8,mm:0}; const saju=getSaju(birth);
 const legacy=getDaeun({saju,gender:'남',birth}); const v6=movementV6.getDaeun({saju,gender:'남',birth});
 assert.equal(Number.isInteger(legacy.days),true); assert.equal('minutes' in legacy,false);
 assert.equal(v6.precision,'minute'); assert.equal(v6.days,v6.minutes/1440);
 assert.equal(movementV6.MOVEMENT_INDEX_VERSION,'movement-signal-index-v6-daeun-day-horse');
});
test('Tokyo explicit minute calculation uses same UTC+9 clock as modern Seoul',()=>{
 const birth={y:1997,m:6,d:28,hh:8,mm:0}; const calc=timezone=>{const b={...birth,timezone}; return movementV6.getDaeun({saju:getSaju(b),gender:'남',birth:b});};
 assert.deepEqual(calc('Asia/Tokyo'),calc('Asia/Seoul'));
});
test('malformed period is rejected',()=>{
 const birth={y:1997,m:6,d:28,hh:8,mm:0,period:{start:[9,0],end:[7,0]}};
 assert.throws(()=>movementV6.getDaeun({saju:getSaju(birth),gender:'남',birth}),{code:'daeun-period'});
});

test('period range includes both sides of a jeol transition, including its own representative',()=>{
 const cases=[
  {birth:{y:1970,m:11,d:8,hh:4,mm:58},gender:'남'},
  {birth:{y:1970,m:12,d:7,hh:21,mm:36},gender:'여'},
 ];
 const period={start:[0,0],end:[22,59]};
 for(const {birth,gender} of cases){
  const range=movementV6.getDaeun({saju:getSaju(birth),gender,birth:{...birth,period}});
  assert.equal(range.precision,'period');
  assert.deepEqual(range.startAgeRange,[1,10]);
  assert.ok(range.startAge>=range.startAgeRange[0]&&range.startAge<=range.startAgeRange[1]);
  // Enumerate independently across every instant in the declared interval.
  const candidates=[];
  for(let minute=0;minute<23*60;minute++){
   const b={...birth,hh:Math.floor(minute/60),mm:minute%60};
   candidates.push(movementV6.getDaeun({saju:getSaju(b),gender,birth:b}).startAge);
  }
  assert.deepEqual(range.startAgeRange,[Math.min(...candidates),Math.max(...candidates)]);
 }
});

test('period end honors the same supported late-evening clock as the representative birth',()=>{
 const birth={y:2000,m:6,d:9,hh:23,mm:15};
 const saju=getSaju(birth);
 const period={start:[22,30],end:[23,29]};
 const result=movementV6.getDaeun({saju,gender:'남',birth:{...birth,period}});
 assert.equal(result.precision,'period');
 assert.ok(result.startAgeRange[0]<=result.startAge&&result.startAge<=result.startAgeRange[1]);
 assert.throws(()=>movementV6.getDaeun({saju,gender:'남',birth:{...birth,period:{...period,end:[23,30]}}}),{code:'daeun-period'});
 for(const time of [{...birth,hh:22,timezone:'Asia/Tokyo'},{y:1955,m:7,d:1,hh:22,mm:15}]){
  assert.throws(()=>movementV6.getDaeun({saju:getSaju(time),gender:'남',birth:{...time,period:{start:[22,0],end:[23,15]}}}),{code:'daeun-period'});
 }
});

test('false or otherwise non-object period is rejected rather than treated as exact time',()=>{
 const birth={y:2000,m:6,d:9,hh:12,mm:0},saju=getSaju(birth);
 for(const period of [false,0,'',[],true])assert.throws(()=>movementV6.getDaeun({saju,gender:'남',birth:{...birth,period}}),{code:'daeun-period'});
});
