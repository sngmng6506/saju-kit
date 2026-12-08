import test from 'node:test';
import assert from 'node:assert/strict';
import {listNamedPatterns,getNamedPattern,analyzeNamedPatterns,NAMED_PATTERNS_VERSION} from 'saju-kit/service';
import {projectNamedPatterns} from '../../src/features/auxiliary/named-patterns-v1.js';
import {getSaju} from '../../src/core/calendar.js';
import {stemInfo,branchElement} from '../../src/core/elements.js';
const policy=NAMED_PATTERNS_VERSION,birthBasis='verified-chart';
const chart=xs=>({pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,xs[i]?{stem:xs[i][0],branch:xs[i][1],text:xs[i]}:null]))});
const project=(xs,opts={})=>projectNamedPatterns(chart(xs),{birthBasis,includeNonMatches:true,...opts});
const row=(r,id)=>r.patterns.find(x=>x.id===id);
test('catalog identity, provenance and independent copies',()=>{
 const a=listNamedPatterns(),b=listNamedPatterns();
 assert.equal(a.length,13);assert.equal(new Set(a.map(r=>r.id)).size,a.length);
 assert.equal(getNamedPattern('missing'),null);
 for(const r of a){assert.ok(r.source.url.startsWith('https://'));assert.ok(r.source.locator);assert.ok(r.variants.every(v=>v.unresolved.length));assert.deepEqual(getNamedPattern(r.id),r);}
 assert.equal(getNamedPattern('gang-hwi-sang-yeong').source.type,'modern-convention');
 a[0].variants[0].required[0].values.length=0;assert.deepEqual(b,listNamedPatterns());
});
test('source-scoped positive, negative and unknown controls',()=>{
 let r=project(['갑인','임자','병오','계사']);
 assert.equal(row(r,'gang-hwi-sang-yeong').status,'structural-match');
 assert.equal(row(r,'gang-hwi-sang-yeong').variants[0].context.find(x=>x.id==='cloud-context').state,'observed');
 assert.equal(row(r,'gang-hwi-sang-yeong').actualFormation,null);
 r=project(['갑인','을묘','병오',null]);
 assert.equal(row(r,'gang-hwi-sang-yeong').status,'undetermined');
 r=project(['갑인','을묘','병오','정사']);
 assert.equal(row(r,'gang-hwi-sang-yeong').status,'not-matched');
 assert.equal(row(r,'mok-hwa-gyo-hwi').status,'structural-match');
 r=project(['갑인','병신','경신','병자']);
 assert.equal(row(r,'geum-baek-su-cheong').status,'structural-match');
 r=project(['갑인','병오','경신','병자']);
 assert.equal(row(r,'geum-baek-su-cheong').status,'not-matched');
 r=project(['갑인','병오','을묘','정사']);
 assert.equal(row(r,'deung-ra-gye-gap').status,'structural-match');
 assert.equal(row(r,'jia-fire').status,'not-matched');
 assert.equal(project(['갑인','병오','을묘','정사'],{birthBasis:'provisional-chart'}).patterns.length,0);
});
test('120 calendar charts and all observed witnesses resolve to natal positions',()=>{
 let charts=0,patterns=0,hits=0,witnesses=0,restricted=0;
 for(let i=0;i<120;i++){
 const birth={y:1990+(i*17)%35,m:1+(i*7)%12,d:8+(i*11)%18,hh:(i*5+3)%23,mm:0};
 const p=getSaju(birth).pillars;
 const r=analyzeNamedPatterns({birth,birthBasis,policy,includeNonMatches:true});
 assert.equal(r.patterns.length,13);charts++;
 for(const x of r.patterns){patterns++;hits+=Number(x.status==='structural-match');assert.equal(x.actualFormation,null);
 const catalog=getNamedPattern(x.id);
 for(const v of x.variants)for(const c of [...v.required,...v.context]){
 const rule=catalog.variants.find(q=>q.id===v.id);
 const def=[...rule.required,...rule.context].find(q=>q.id===c.id);
 for(const w of c.witnesses){
 assert.ok(p[w.position]);assert.ok(!def.position||w.position===def.position);
 const value=def.kind==='element'?(w.field==='stem'?stemInfo(p[w.position].stem).element:branchElement(p[w.position].branch)):p[w.position][w.field==='pillar'?'text':w.field];
 assert.equal(w.value,value);assert.ok(def.values.includes(w.value));witnesses++;
 }
 assert.equal(c.state,c.witnesses.length?'observed':(def.position?[def.position]:Object.keys(p)).some(k=>!p[k])?'unknown':'absent');
 }
 }
 assert.deepEqual(analyzeNamedPatterns({birth,birthBasis,policy}).patterns,r.patterns.filter(x=>x.status!=='not-matched'));
 assert.equal(analyzeNamedPatterns({birth,birthBasis:'provisional-chart',policy}).patterns.length,0);restricted++;
 }
 assert.throws(()=>analyzeNamedPatterns({birth:{y:2000,m:1,d:1},birthBasis,policy:'wrong'}));
 console.log('V40_NAMED '+JSON.stringify({charts,patterns,hits,witnesses,restricted}));
});
