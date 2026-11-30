import test from 'node:test';
import assert from 'node:assert/strict';
import {getWolun,getIlun,getTemporalPillars,analyzeTemporalContext,analyzeSaju,getSaju,getDayPillar,getSeun,movementV6} from '../src/index.js';
import {observeTransitEvidence} from '../src/features/transit/evidence.js';
const basis='UTC+09:00',birth={y:2000,m:2,d:9,hh:12,mm:0},target={y:2026,m:6,d:1,hh:12,mm:0,timeBasis:basis};
const before=t=>{const d=new Date(Date.UTC(t.y,t.m-1,t.d,t.hh,t.mm)-60000);return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),hh:d.getUTCHours(),mm:d.getUTCMinutes(),timeBasis:basis}};
test('solar month boundaries and natal calendar parity',()=>{
 for(const year of [2000,2026,2099])for(let month=1;month<=12;month++){
  const w=getWolun(year,month),at={...w.startsAt,timeBasis:basis},prior=getTemporalPillars(before(at)),now=getTemporalPillars(at);
  assert.deepEqual(now.wolun,w);assert.equal(prior.wolun.month,month===1?12:month-1);
  assert.equal(prior.seun.year,month===1?year-1:year);assert.deepEqual(prior.wolun.endsBefore,w.startsAt);
  if(at.hh!==23){const c=getSaju({...w.startsAt,timezone:'Asia/Tokyo'});assert.deepEqual(now.wolun.pillar,c.pillars.month);assert.deepEqual(now.seun.pillar,c.pillars.year);}
  assert.deepEqual(now.seun.pillar,getSeun(year).pillar);
 }
 assert.equal(getTemporalPillars({y:1900,m:1,d:1,hh:0,mm:0,timeBasis:basis}).seun.year,1899);
 assert.equal(getTemporalPillars({y:2100,m:12,d:31,hh:23,mm:59,timeBasis:basis}).seun.year,2100);
});
test('civil day midnight and 23h target are explicit, invalid values fail',()=>{
 const x={y:2024,m:2,d:29,hh:23,mm:59,timeBasis:basis};
 assert.deepEqual(getTemporalPillars(x).ilun,getIlun(x));assert.deepEqual(getIlun(x).pillar,getDayPillar(x));
 assert.notEqual(getIlun({...x,d:28}).pillar.text,getIlun(x).pillar.text);
 for(const bad of [{...x,timeBasis:'Asia/Seoul'},{...x,mm:60},{...x,d:30}])assert.throws(()=>getTemporalPillars(bad));
 assert.throws(()=>getWolun(2026,13));
});
const input={birth,target,birthBasis:'verified-chart',policy:'temporal-context-v1'};
test('four layers compare positions once and retain legacy annual pair parity',()=>{
 const r=analyzeTemporalContext({...input,gender:'남'}),saju=getSaju(birth),o=r.observations;
 assert.equal(r.daeun.status,'observed');assert.equal(o.layers.length,4);assert.equal(o.pairs.length,22);
 assert.equal(new Set(o.pairs.map(p=>p.left+':'+p.right)).size,22);
 assert.ok(o.pairs.every(p=>p.effectsConfirmed===false&&!p.branchSignals.some(s=>s.type==='branch.selfPunishment')));
 const legacy=observeTransitEvidence({saju,daeun:r.daeun.band,seun:r.calendar.seun.pillar});
 const annual=o.pairs.filter(p=>['daeun','seun'].includes(p.left)&&!['wolun','ilun'].includes(p.right)).map(({repeatedBranch,...p})=>p);
 assert.deepEqual(annual,legacy.pairs.map(p=>({...p,branchSignals:p.branchSignals.filter(s=>s.type!=='branch.selfPunishment')})));
 assert.deepEqual(r.daeun.calculation,movementV6.getDaeun({saju,birth,gender:'남'}));
 assert.deepEqual(analyzeSaju({birth,birthBasis:'verified-chart',modules:['temporal'],gender:'남',temporal:{target}}).modules.temporal.result,r);
});
test('partial, provisional and optional decade never fabricate a pillar',()=>{
 const partial=analyzeTemporalContext({...input,birth:{y:2000,m:2,d:9},gender:'남'});
 assert.equal(partial.status,'partial');assert.equal(partial.daeun.status,'unavailable');assert.equal(partial.observations.pairs.length,12);
 const provisional=analyzeTemporalContext({...input,birthBasis:'provisional-chart',gender:'남'});
 assert.equal(provisional.status,'unavailable');assert.equal(provisional.observations,null);assert.equal(provisional.daeun.band,null);
 const noDecade=analyzeTemporalContext(input);assert.equal(noDecade.daeun.status,'not-requested');assert.equal(noDecade.observations.pairs.length,15);
 assert.throws(()=>analyzeTemporalContext({...input,target:{...target,y:1999}}),{code:'temporal-before-birth'});
});
