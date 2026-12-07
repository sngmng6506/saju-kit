import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {analyzeHourComparison,HOUR_COMPARISON_VERSION} from '../src/features/hour-exploration/hour-comparison-v1.js';
import {projectHourQuestionnaire} from '../src/features/hour-exploration/hour-questionnaire-v1.js';
import {projectHourThemeExploration,analyzeHourThemeExploration,HOUR_THEME_EXPLORATION_VERSION} from '../src/features/hour-exploration/hour-theme-exploration-v1.js';
import {solarTermInstant} from '../src/core/calendar.js';
// Deterministic smoke panel, not a population sample. Ten consecutive dates
// cover all day stems; seasonal/term/clock/lunar cases exercise policy edges.
const panel=[
 ...Array.from({length:10},(_,i)=>({y:2000,m:2,d:9+i})),
 ...[3,4,5,6,7,8,9,10,11,12,1].map(m=>({y:2001,m,d:15})),
 ...[0,2,8,14,20].map(i=>{const {y,m,d}=solarTermInstant(2000,i);return {y,m,d};}),
 {y:1955,m:7,d:1},{y:1988,m:5,d:8},{y:1988,m:10,d:9},
 {y:2000,m:2,d:9,timezone:'Asia/Tokyo'},
 {y:2000,m:1,d:1,calendar:'lunar'}
];
const rows=[];
for(const birth of panel){
 const start=performance.now();
 const c=analyzeHourComparison({birth,policy:HOUR_COMPARISON_VERSION});
 const q=projectHourQuestionnaire(c),functionalMs=performance.now()-start;
 const themeStart=performance.now();
 const t=analyzeHourThemeExploration({birth,policy:HOUR_THEME_EXPLORATION_VERSION});
 const themeMs=performance.now()-themeStart;
 assert.deepEqual(t,projectHourThemeExploration(c));
 assert.equal(c.coveredMinutes+c.excludedMinutes,1440);
 const signatures=new Map();
 for(const candidate of t.candidates){
  const key=JSON.stringify(t.questions.map(q=>candidate.themeIds.includes(q.themeId)));
  signatures.set(key,(signatures.get(key)??0)+1);
 }
 const n=c.candidates.length,total=n*(n-1)/2;
 const themePairs=total-[...signatures.values()].reduce((s,k)=>s+k*(k-1)/2,0);
 assert.ok(q.coverage.separatedPairs<=total&&themePairs<=total);
 const row={birth,candidates:n,coveredMinutes:c.coveredMinutes,functionalQuestions:q.questions.length,themeQuestions:t.questions.length,functionalPairs:q.coverage.separatedPairs,themePairs,totalPairs:total,functionalMs:Math.round(functionalMs),themeMs:Math.round(themeMs)};
 rows.push(row);console.log(JSON.stringify(row));
}
const eligible=rows.filter(r=>r.candidates>1);
const summarize=(questionKey,pairKey,timeKey)=>({available:eligible.filter(r=>r[questionKey]>0).length,eligible:eligible.length,questionCounts:Object.fromEntries([...new Set(eligible.map(r=>r[questionKey]))].sort((a,b)=>a-b).map(k=>[k,eligible.filter(r=>r[questionKey]===k).length])),meanPairCoverage:eligible.length?eligible.reduce((s,r)=>s+r[pairKey]/r.totalPairs,0)/eligible.length:null,medianMs:eligible.map(r=>r[timeKey]).sort((a,b)=>a-b)[Math.floor(eligible.length/2)]??null});
console.log('PANEL_SUMMARY '+JSON.stringify({dates:rows.length,eligible:eligible.length,unavailable:rows.filter(r=>!r.candidates).length,functional:summarize('functionalQuestions','functionalPairs','functionalMs'),theme:summarize('themeQuestions','themePairs','themeMs')}));
