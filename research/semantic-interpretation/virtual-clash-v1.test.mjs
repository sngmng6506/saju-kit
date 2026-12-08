import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeVirtualClash,projectVirtualClash,listVirtualClashRules,VIRTUAL_CLASH_VERSION,VIRTUAL_BRANCHES_CONVENTION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
import {getSaju,getDayPillar} from '../../src/core/calendar.js';
import {branchPairRelations} from '../../src/core/relations.js';
const opts={policy:VIRTUAL_CLASH_VERSION,convention:VIRTUAL_BRANCHES_CONVENTION,birthBasis:'verified-chart'};
test('six classical days and all 12 hour branches',()=>{
 const rules=listVirtualClashRules();assert.equal(rules.length,6);
 const pos=['year','month','day','hour'];
 for(const rule of rules){
 let date;for(let d=1;d<=60;d++){const t=new Date(Date.UTC(2000,0,d)),q={y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate()};if(getDayPillar(q).text===rule.day){date=q;break;}}
 assert.ok(date);
 for(let i=0;i<12;i++){
 const birth={...date,hh:2*i,mm:0},p=getSaju(birth).pillars,r=analyzeVirtualClash({...opts,birth});
 assert.equal(r.candidates.length,1);const c=r.candidates[0];assert.equal(c.id,rule.id);
 assert.equal(c.symbolicOfficer.tenGod,'정관');assert.ok(c.symbolicOfficer.hiddenRole);
 assert.deepEqual(c.repeatPositions,pos.filter(k=>p[k].branch===rule.anchorBranch));
 assert.deepEqual(c.filledPositions,pos.filter(k=>p[k].branch===rule.targetBranch));
 assert.equal(c.repetitionScreen,c.repeatPositions.length>=2?'observed':'not-observed');
 assert.equal(c.actualClashes.length,c.repeatPositions.length*c.filledPositions.length);
 for(const q of c.actualClashes)assert.ok(branchPairRelations(p[q.anchor].branch,p[q.target].branch).some(x=>x.type==='branch.clash'));
 assert.equal(c.actualFormation,null);assert.equal(c.actualVirtualActor,null);
 }
 }
});
test('projection, restricted scope, nonlisted days and unknown hour',()=>{
 const birth={y:2000,m:2,d:9,hh:12,mm:0};
 const c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 assert.deepEqual(projectVirtualClash(c,opts),analyzeVirtualClash({...opts,birth}));
 assert.deepEqual(analyzeVirtualClash({...opts,birth,birthBasis:'provisional-chart'}).candidates,[]);
 let n=0;for(let i=0;i<60;i++){const d=new Date(Date.UTC(2000,2,1+i)),b={y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),hh:12,mm:0};const r=analyzeVirtualClash({...opts,birth:b});n+=r.candidates.length;}
 assert.equal(n,6);
});
