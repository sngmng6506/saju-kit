import test from 'node:test';
import assert from 'node:assert/strict';
import {listSeasonalStemPatterns,getSeasonalStemPattern,analyzeSeasonalStemPatterns,SEASONAL_STEM_PATTERNS_VERSION,listNamedPatterns,analyzeNamedPatterns,NAMED_PATTERNS_VERSION} from 'saju-kit/service';
import {projectSeasonalStemPatterns} from '../../src/features/auxiliary/seasonal-stem-patterns-v1.js';
import {getSaju} from '../../src/core/calendar.js';
import {STEMS,BRANCHES,pillarFromIndex} from '../../src/core/ganji.js';
const basis='verified-chart',policy=SEASONAL_STEM_PATTERNS_VERSION;
const positions=['year','month','day','hour'];
const chart=xs=>({pillars:Object.fromEntries(positions.map((p,i)=>[p,xs[i]?{stem:xs[i][0],branch:xs[i][1],text:xs[i]}:null]))});
const project=xs=>projectSeasonalStemPatterns(chart(xs),{birthBasis:basis,includeNonMatches:true});
const find=(r,id)=>r.patterns.find(x=>x.id===id);
test('all ten day stems and source provenance, legacy inventory frozen',()=>{
 const a=listSeasonalStemPatterns();
 assert.equal(a.length,14);assert.equal(new Set(a.map(x=>x.id)).size,14);
 assert.equal(new Set(a.map(x=>x.variants[0].required[0].values[0])).size,10);
 assert.equal(a.filter(x=>x.notation==='classical-phrase').length,4);
 assert.equal(listNamedPatterns().length,13);
 for(const r of a){assert.deepEqual(getSeasonalStemPattern(r.id),r);assert.ok(r.source.locator);assert.ok(r.source.url.startsWith('https://'));assert.ok(r.variants[0].unresolved.length);}
 a[0].name='mutation';assert.notEqual(listSeasonalStemPatterns()[0].name,'mutation');
});
test('named conditions distinguish month, day and negative evidence',()=>{
 assert.equal(find(project(['임자','갑오','무진','신유']),'gun-sin-gyeong-hoe').status,'structural-match');
 assert.equal(find(project(['임자','갑자','무진','신유']),'gun-sin-gyeong-hoe').status,'not-matched');
 assert.equal(find(project(['임자','갑오','기미','신유']),'gun-sin-gyeong-hoe').status,'not-matched');
 assert.equal(find(project(['병인','갑자','을묘','정사']),'han-gok-hoe-chun').status,'structural-match');
 assert.equal(find(project(['병인','갑자','을묘','계사']),'han-gok-hoe-chun').status,'not-matched');
 const partial=find(project(['병인','갑자','을묘',null]),'han-gok-hoe-chun');
 assert.equal(partial.status,'undetermined');
 assert.equal(partial.variants[0].required.find(c=>c.expect==='absent').state,'unknown');
 assert.equal(find(project(['갑인','임인','병오','경자']),'cheon-hwa-ji-yun').status,'structural-match');
 assert.equal(find(project(['갑인','임자','병오','경자']),'cheon-hwa-ji-yun').status,'not-matched');
});
test('every catalog row has positive and season/day/partner negative controls',()=>{
 const make=(s,b)=>({stem:s,branch:b,text:s+b});
 const choose=(s,b)=>make(s,b??BRANCHES[STEMS.indexOf(s)%2]);
 let controls=0;
 for(const r of listSeasonalStemPatterns()){
 const v=r.variants[0],day=v.required[0].values[0],month=v.required[1].values[0];
 const other=v.required.slice(2).filter(c=>c.expect!=='absent').map(c=>c.values[0]);
 const banned=v.required.filter(c=>c.expect==='absent').flatMap(c=>c.values);
 const filler=STEMS.find(s=>s!==day&&!other.includes(s)&&!banned.includes(s));
 const m=make(STEMS.find(s=>STEMS.indexOf(s)%2===BRANCHES.indexOf(month)%2&&!banned.includes(s)&&!other.includes(s)),month);
 // Keep both partner stems in year/hour even when month parity differs.
 const p={year:choose(other[0]??filler),month:m,day:choose(day),hour:choose(other[1]??filler)};
 const call=p=>find(projectSeasonalStemPatterns({pillars:p},{birthBasis:basis,includeNonMatches:true}),r.id).status;
 assert.equal(call(p),'structural-match',r.id);controls++;
 const out=BRANCHES.find(b=>!v.required[1].values.includes(b));
 assert.equal(call({...p,month:make(STEMS[BRANCHES.indexOf(out)%2],out)}),'not-matched',r.id);controls++;
 assert.equal(call({...p,day:choose(STEMS.find(s=>s!==day))}),'not-matched',r.id);controls++;
 const remove=other[0];if(remove){
 const q=Object.fromEntries(Object.entries(p).map(([k,x])=>[k,x.stem===remove?choose(filler,k==='month'?month:undefined):x]));
 if(STEMS.indexOf(q.month.stem)%2!==BRANCHES.indexOf(month)%2)q.month=make(STEMS.find(s=>s!==remove&&STEMS.indexOf(s)%2===BRANCHES.indexOf(month)%2),month);
 assert.equal(call(q),'not-matched',r.id);controls++;
 }
 }
 assert.equal(controls,56);
});
test('calendar charts and three-valued reference screen',()=>{
 let charts=0,reviews=0,hits=0,restricted=0,conditions=0;
 for(let i=0;i<240;i++){
 const birth={y:1965+(i*17)%59,m:1+(i*7)%12,d:8+(i*11)%18,hh:(i*5+3)%23,mm:0},p=getSaju(birth).pillars;
 const input={birth,birthBasis:basis,policy,includeNonMatches:true};
 const r=analyzeSeasonalStemPatterns(input);assert.equal(r.patterns.length,14);charts++;
 for(const row of r.patterns){
 const v=getSeasonalStemPattern(row.id).variants[0],a=row.variants[0];reviews++;
 for(const c of v.required){
 const known=(c.position?[c.position]:positions).map(k=>p[k]);
 const hit=known.some(x=>x&&c.values.includes(x[c.kind]));
 const state=hit?'observed':known.some(x=>!x)?'unknown':'absent';
 assert.equal(a.required.find(x=>x.id===c.id).state,state);conditions++;
 }
 const failed=a.required.some(c=>c.state!=='unknown'&&c.state!==(c.expect??'observed'));
 const unknown=a.required.some(c=>c.state==='unknown');
 assert.equal(row.status,failed?'not-matched':unknown?'undetermined':'structural-match');
 assert.equal(row.actualFormation,null);hits+=Number(row.status==='structural-match');
 }
 assert.deepEqual(analyzeSeasonalStemPatterns({...input,includeNonMatches:false}).patterns,r.patterns.filter(x=>x.status!=='not-matched'));
 assert.equal(analyzeSeasonalStemPatterns({...input,birthBasis:'provisional-chart'}).patterns.length,0);restricted++;
 assert.equal(analyzeNamedPatterns({...input,policy:NAMED_PATTERNS_VERSION}).catalogSize,13);
 }
 assert.throws(()=>analyzeSeasonalStemPatterns({birth:{y:2000,m:1,d:1},birthBasis:basis,policy:'wrong'}));
 console.log('V40_SEASONAL_STEMS '+JSON.stringify({charts,reviews,hits,restricted,conditions}));
});
