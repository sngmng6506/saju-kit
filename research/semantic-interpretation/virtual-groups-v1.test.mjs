import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeVirtualGroups,projectVirtualGroups,VIRTUAL_GROUPS_VERSION,VIRTUAL_BRANCHES_CONVENTION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
import {getSaju} from '../../src/core/calendar.js';
import {branchGroupDefinitions} from '../../src/core/relations.js';
const opts={policy:VIRTUAL_GROUPS_VERSION,convention:VIRTUAL_BRANCHES_CONVENTION,birthBasis:'verified-chart'};
test('240 charts: group and occurrence closure, missing-hour boundaries',()=>{
 const seen=new Set(),positions=['year','month','day','hour'];
 for(let i=0;i<240;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%12===0?null:i%23,mm:i%12===0?null:0};
 const p=getSaju(birth).pillars,r=analyzeVirtualGroups({...opts,birth});
 let count=0;
 for(const [family,defs] of Object.entries(branchGroupDefinitions()))for(const def of defs){
 const members=def.branches.map(branch=>({branch,positions:positions.filter(k=>p[k]?.branch===branch)})),obs=members.filter(m=>m.positions.length);
 const g=r.groups.find(g=>g.id===family+':'+def.element);
 if(obs.length<2){assert.equal(g,undefined);continue;}
 count++;assert.deepEqual(g.members,members);seen.add(g.kind);
 const missing=members.find(m=>!m.positions.length)?.branch??null;
 assert.equal(g.missingBranch,missing);assert.equal(g.virtualCandidate,missing===def.branches[1]);assert.equal(g.presence,missing?(r.completeHour?'absent':'unknown-hour'):'complete');
 assert.equal(g.witnesses.length,obs.reduce((n,m)=>n*m.positions.length,1));
 for(const w of g.witnesses)assert.deepEqual(w.map(k=>p[k].branch),obs.map(m=>m.branch));
 assert.equal(g.actualVirtualActor,null);assert.equal(g.actualTransformation,null);
 for(const id of g.midpointIds)assert.ok(r.base.candidates.some(c=>c.id===id&&c.branch===missing));
 }
 assert.equal(r.groups.length,count);
 }
 assert.equal(seen.size,6);
});
test('projection and restricted input',()=>{
 const birth={y:2000,m:2,d:9,hh:12,mm:0};
 const c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 assert.deepEqual(projectVirtualGroups(c,opts),analyzeVirtualGroups({...opts,birth}));
 assert.deepEqual(analyzeVirtualGroups({...opts,birth,birthBasis:'provisional-chart'}).groups,[]);
 assert.throws(()=>analyzeVirtualGroups({...opts,birth,policy:'bad'}));
});
