import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import * as root from 'saju-kit';
import {auditArchitecture} from '../scripts/audit-architecture.mjs';
import {dependencyClosure,summarizeSamples} from '../scripts/lib/library-metrics.mjs';
test('public package entries expose only intended aliases with narrow dependency closures',async()=>{
 const p=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8')),a=auditArchitecture();
 const whole=dependencyClosure(a.graph,'src/index.js');
 const expected={"calendar":["SajuError","getSaju","getDayPillar","lunarToSolar","solarToLunar","solarTermInstant","getWolun","getIlun","getTemporalPillars","TEMPORAL_CALENDAR_VERSION","getSeun"],"natal":["analyzeNatalStructure","tenGodForStem","findHiddenStemOccurrences","analyzeNatalContext","analyzeNatalRelations","analyzeCrossChartRelations","getHiddenStems","HIDDEN_STEMS_VERSION","analyzeCompatibility","branchRelationsV2","analyzeBranchGroupsV2","EXTENDED_RELATIONS_VERSION"],"temporal":["getWolun","getIlun","getTemporalPillars","TEMPORAL_CALENDAR_VERSION","analyzeTemporalContext","TEMPORAL_CONTEXT_VERSION"],"shinsal":["analyzeShinsal","SHINSAL_VERSION"],"analysis":["analyzeSaju","SAJU_ANALYSIS_VERSION"],"movement-v6":["getDaeun","daeunSu","daeunSuMinutes","daeunDirection","branchRelation","getSeun","getYeokmaBranch","getJisalBranch","getYearSignals","getCombinationSignals","COMBINATION_GROUPS","explainYearSignals","summarizeMovementSignals","MOVEMENT_INDEX_VERSION","MOVEMENT_SIGNAL_WEIGHTS","getYearTimeline","analyzeMovementTimeline"]};
 for(const [name,names] of Object.entries(expected)){
  const sub=await import('saju-kit/'+name);
  assert.deepEqual(Object.keys(sub).sort(),[...names].sort());
  for(const n of names)assert.equal(sub[n],name==='movement-v6'?root.movementV6[n]:root[n]);
  const closure=dependencyClosure(a.graph,p.exports['./'+name].import.slice(2));
  assert.ok(closure.length<whole.length,name);
  assert.ok(!closure.includes('src/index.js'),name);
  if(name!=='analysis')assert.ok(!closure.some(f=>f.includes('/pattern/')||f.includes('/strength/')),name);
  assert.ok(readFileSync(new URL('../'+p.exports['./'+name].types.slice(2),import.meta.url),'utf8').length);
 }
 assert.deepEqual(a.missing,[]);assert.deepEqual(a.violations,[]);assert.deepEqual(a.cycles,[]);
});
test('runtime vendor source remains JavaScript-only and types ship separately',()=>{
 function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(new URL(e.name+'/',dir)):[e.name]);}
 assert.ok(walk(new URL('../src/',import.meta.url)).every(n=>n.endsWith('.js')));
 const p=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
 assert.ok(p.files.includes('types'));assert.equal(p.exports['.'].types,p.types);
});
test('metrics deduplicate cycles and reject incomplete graphs or invalid samples',()=>{
 assert.deepEqual(dependencyClosure({a:['b','c'],b:['c'],c:['a']},'a'),['a','b','c']);
 assert.throws(()=>dependencyClosure({a:['b']},'a'));
 assert.deepEqual(summarizeSamples([5,1,3,2,4]),{samples:5,p50Ms:3,p95Ms:5,meanMs:3});
 assert.throws(()=>summarizeSamples([]));
});

test('calendar upstream notices are explicitly included without granting a project license',()=>{
 const p=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
 assert.ok(p.files.includes('NOTICE.md'));
 assert.equal(p.private,true);
 const notice=readFileSync(new URL('../NOTICE.md',import.meta.url),'utf8');
 for(const literal of ['Copyright (c) 2025 Yoohyojun','Copyright (c) 2018 6tail','fba3253d7305b8b61189bd78318a7a27ed8c9b09','4c45a59f79b856125516f31aefa8295035c16afd','not a license grant for saju-kit itself','https://www.data.go.kr/data/15012679/openapi.do'])assert.ok(notice.includes(literal),literal);
 assert.equal(notice.match(/The above copyright notice and this permission notice shall be included in all/g)?.length,2);
});
