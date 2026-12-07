import test from 'node:test';
import assert from 'node:assert/strict';
import {enumerateHourCandidates,HOUR_CANDIDATES_VERSION} from '../../src/features/hour-exploration/hour-candidates-v1.js';
import {getSaju,solarTermInstant} from '../../src/core/calendar.js';
const run=birth=>enumerateHourCandidates({birth,policy:HOUR_CANDIDATES_VERSION});
test('ordinary date covers all supported minutes and 12 distinct branches',()=>{
 const birth={y:2000,m:2,d:9},a=run(birth);
 assert.equal(a.candidates.length,12);assert.equal(a.types.length,12);
 assert.equal(a.coveredMinutes,1380);assert.equal(a.excludedMinutes,60);
 assert.equal(a.excluded[0].reason,'day-boundary');
 assert.equal(a.candidates[0].coveredMinutes,60);
 for(const c of a.candidates)assert.deepEqual(c.pillars,getSaju({...birth,...c.representative}).pillars);
});
test('solar term day splits candidates at actual minute boundaries',()=>{
 const t=solarTermInstant(2000,2),birth={y:t.y,m:t.m,d:t.d},a=run(birth);
 assert.equal(a.coveredMinutes+a.excludedMinutes,1440);
 for(const c of a.candidates)for(const i of c.intervals)for(const m of [i.startMinute,i.endMinuteExclusive-1]){
  assert.deepEqual(c.pillars,getSaju({...birth,hh:Math.floor(m/60),mm:m%60}).pillars);
 }
 assert.ok(new Set(a.candidates.map(c=>c.pillars.year.text)).size===2);
});
test('historical unsupported clock and invalid input are distinct',()=>{
 const a=run({y:1955,m:7,d:1});
 assert.equal(a.candidates.length,0);assert.equal(a.status,'unavailable');assert.equal(a.excludedMinutes,1440);
 assert.throws(()=>run({y:2000,m:2,d:31}));
 assert.throws(()=>run({y:2000,m:2,d:9,hh:12,mm:0}));
});
