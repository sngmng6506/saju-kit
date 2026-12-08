import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeVirtualBranches,projectVirtualBranches,listVirtualBranchRules,VIRTUAL_BRANCHES_VERSION,VIRTUAL_BRANCHES_CONVENTION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
import {getSaju,hourPillar,getDayPillar} from '../../src/core/calendar.js';
import {BRANCHES} from '../../src/core/ganji.js';
const opts={policy:VIRTUAL_BRANCHES_VERSION,convention:VIRTUAL_BRANCHES_CONVENTION,birthBasis:'verified-chart'};
test('all ten ordered rules through real calendar births and unknown hours',()=>{
 const rules=listVirtualBranchRules();assert.equal(rules.length,10);assert.equal(new Set(rules.map(r=>r.id)).size,10);
 for(const r of rules){
 let date;
 for(let d=1;d<=60;d++){const t=new Date(Date.UTC(2000,0,d)),q={y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate()};if(getDayPillar(q).text===r.day){date=q;break;}}
 const hh=Array.from({length:12},(_,i)=>2*i).find(h=>hourPillar(r.day[0],h).text===r.hour);
 assert.ok(date);assert.notEqual(hh,undefined);
 const birth={...date,hh,mm:0};
 const result=analyzeVirtualBranches({...opts,birth}),c=result.candidates.find(c=>c.ruleId===r.id);
 assert.ok(c,r.id);assert.equal(c.branch,r.branch);assert.equal(c.sameStem,true);assert.equal(c.actualFormation,null);
 // Pick a later occurrence of the same day pillar if the first is a solar term day.
 let unknown=null;
 for(let i=0;i<6&&!unknown;i++){const t=new Date(Date.UTC(date.y,date.m-1,date.d+60*i));try{unknown=analyzeVirtualBranches({...opts,birth:{y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate(),hh:null,mm:null}});}catch(e){if(e.code!=='time-required')throw e;}}
 assert.ok(unknown);assert.ok(unknown.pendingRules.some(q=>q.ruleId===r.id));
 }
});
test('120 charts: literal fill, cyclic midpoint and scope',()=>{
 for(let i=0;i<120;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%23,mm:0},p=getSaju(birth).pillars,r=analyzeVirtualBranches({...opts,birth});
 const positions=['year','month','day','hour'];let expected=0;
 for(let j=0;j<3;j++){if(!p[positions[j]]||!p[positions[j+1]])continue;const a=BRANCHES.indexOf(p[positions[j]].branch),b=BRANCHES.indexOf(p[positions[j+1]].branch);if([2,10].includes((b-a+12)%12))expected++;}
 assert.equal(r.candidates.length,expected);
 for(const c of r.candidates){const fill=positions.filter(k=>p[k]?.branch===c.branch);assert.deepEqual(c.filledPositions,fill);assert.equal(c.presence,fill.length?'filled':r.completeHour?'absent':'unknown-hour');assert.equal(c.actualFormation,null);}
 }
 const birth={y:2000,m:2,d:9,hh:12,mm:0};
 const c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 assert.deepEqual(projectVirtualBranches(c,opts),analyzeVirtualBranches({...opts,birth}));
 assert.deepEqual(analyzeVirtualBranches({...opts,birth,birthBasis:'provisional-chart'}).candidates,[]);
 assert.throws(()=>analyzeVirtualBranches({...opts,birth,convention:'bad'}));
});
