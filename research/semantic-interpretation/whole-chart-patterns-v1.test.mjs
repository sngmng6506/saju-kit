import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeWholeChartPatterns,listWholeChartPatterns,getWholeChartPattern,WHOLE_CHART_PATTERNS_VERSION} from 'saju-kit/service';
import {projectWholeChartPatterns} from '../../src/features/auxiliary/whole-chart-patterns-v1.js';
import {observeMingliFormation} from '../../src/features/service/mingli-formation-v1.js';
import {getSaju} from '../../src/core/calendar.js';
import {pillarFromIndex} from '../../src/core/ganji.js';
const positions=['year','month','day','hour'],birthBasis='verified-chart',policy=WHOLE_CHART_PATTERNS_VERSION;
const chart=xs=>({pillars:Object.fromEntries(positions.map((k,i)=>[k,xs[i]?{stem:xs[i][0],branch:xs[i][1],text:xs[i]}:null]))});
const project=xs=>projectWholeChartPatterns(chart(xs),{birthBasis,includeNonMatches:true});
const status=(r,id)=>r.patterns.find(x=>x.id===id).status;
test('catalog and source scopes',()=>{
 const a=listWholeChartPatterns();assert.equal(a.length,14);assert.equal(new Set(a.map(x=>x.id)).size,14);
 for(const x of a){assert.deepEqual(getWholeChartPattern(x.id),x);assert.ok(x.source.locator);assert.ok(x.source.url.startsWith('https://'));}
 a[0].name='mutated';assert.notEqual(listWholeChartPatterns()[0].name,'mutated');assert.equal(getWholeChartPattern('none'),null);
});
test('all fourteen structures have constructed positive controls',()=>{
 const controls=[
 ['cheon-won-il-gi',['갑자','갑인','갑진','갑오']],
 ['ji-mul-sang-dong',['갑인','병인','무인','경인']],
 ['gan-ji-il-gi',['갑자','갑자','갑자','갑자']],
 ['yang-gan-bul-jap',['갑자','을축','갑인','을묘']],
 ['cheon-ji-deok-hap',['갑자','기축','병인','신해']],
 ['sa-saeng',['갑인','경신','정사','계해']],
 ['sa-jeong',['갑자','병오','을묘','신유']],
 ['sa-myo',['무진','무술','기축','기미']],
 ['yang-sin-seong-sang',['갑인','을묘','병오','정사']],
 ['gok-jik',['갑인','을묘','갑진','병오']],
 ['yeom-sang',['정사','병오','정미','갑인']],
 ['ga-saek',['무진','무술','기축','기미']],
 ['jong-hyeok',['경신','신유','경술','갑인']],
 ['yun-ha',['계해','임자','계축','갑인']]
 ];
 for(const [id,xs] of controls){assert.equal(status(project(xs),id),'structural-match',id);assert.notEqual(status(project(['갑자','병인','무진','경오']),id),'structural-match',id);}
 const r=project(['갑자','갑자','갑자','갑자']);assert.equal(r.links.length,2);
 assert.equal(status(project(['무진','갑인','기축','병오']),'ga-saek'),'review-candidate');
 assert.equal(status(project(['갑자','갑자','갑자',null]),'gan-ji-il-gi'),'undetermined');
 assert.equal(status(project(['갑자','병인','갑진',null]),'cheon-won-il-gi'),'not-matched');
 assert.equal(status(project(['갑자','기축','병인',null]),'cheon-ji-deok-hap'),'structural-match');
});
test('calendar parity, exact pair evidence and conservative partial completions',()=>{
 let charts=0,checks=0,hits=0,partialChecks=0,restricted=0;
 for(let i=0;i<240;i++){
 const birth={y:1965+(i*17)%59,m:1+(i*7)%12,d:8+(i*11)%18,hh:(i*5+3)%23,mm:0};
 const input={birth,birthBasis,policy,includeNonMatches:true},saju=getSaju(birth),p=saju.pillars;
 const r=analyzeWholeChartPatterns(input);assert.equal(r.patterns.length,14);charts++;
 if(p.hour){
 const native=observeMingliFormation({saju,birthBasis});
 assert.equal(status(r,'yang-sin-seong-sang')==='structural-match',native.two.structuralCandidate);
 for(const x of r.patterns.filter(x=>x.rule==='one-element-group')){
 const full=x.element===native.one.element&&native.one.patterns.some(g=>g.scope==='full-branch-set');
 assert.equal(x.status==='structural-match',full);
 }
 }
 for(const x of r.patterns){checks++;hits+=Number(x.status==='structural-match');assert.equal(x.actualFormation,null);}
 assert.deepEqual(analyzeWholeChartPatterns({...input,includeNonMatches:false}).patterns,r.patterns.filter(x=>x.status!=='not-matched'));
 assert.equal(analyzeWholeChartPatterns({...input,birthBasis:'provisional-chart'}).patterns.length,0);restricted++;
 if(i<24){
 const pp={...p,hour:null};
 const partial=projectWholeChartPatterns({pillars:pp},{birthBasis,includeNonMatches:true});
 const variants=Array.from({length:60},(_,j)=>projectWholeChartPatterns({pillars:{...pp,hour:pillarFromIndex(j)}},{birthBasis,includeNonMatches:true}));
 for(const x of partial.patterns){
 const ss=variants.map(v=>status(v,x.id));partialChecks++;
 if(x.status==='structural-match')assert.ok(ss.every(s=>s==='structural-match'));
 if(x.status==='not-matched')assert.ok(ss.every(s=>s==='not-matched'||s==='review-candidate'));
 if(x.status==='undetermined')assert.ok(ss.includes('structural-match')&&ss.some(s=>s!=='structural-match'));
 }
 }
 }
 console.log('V40_WHOLE '+JSON.stringify({charts,checks,hits,partialChecks,restricted}));
});
