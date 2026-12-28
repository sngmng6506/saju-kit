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

test('precise policy uses actual minute boundaries and retains nominal metadata',()=>{
 for(const gender of ['남','여']){
  const args={...input,gender,policy:'temporal-context-v2'};
  const x=analyzeTemporalContext(args),s=x.daeun.transition;
  assert.equal(s.policy,'daeun-calendar-month-v1');
  assert.deepEqual(x.daeun.calculation,analyzeTemporalContext({...args,policy:'temporal-context-v1'}).daeun.calculation);
  assert.equal(s.bands.length,10);
  const minutes=t=>Date.UTC(t.y,t.m-1,t.d,t.hh,t.mm)/60000;
  assert.equal(Math.abs(minutes(s.referenceJeol)-minutes(birth)),x.daeun.calculation.minutes);
  assert.equal(Math.sign(minutes(s.referenceJeol)-minutes(birth)),gender==='남'?1:-1);
  assert.equal(s.elapsed.years*4320+s.elapsed.months*360+(s.elapsed.days*1440+s.elapsed.hours*60+s.elapsed.minutes)/120,x.daeun.calculation.minutes);
  for(let i=0;i<s.bands.length;i++){
   const b=s.bands[i];
   if(b.startsAt.y>2100)break;
   const old=analyzeTemporalContext({...args,target:before(b.startsAt)}),next=analyzeTemporalContext({...args,target:b.startsAt});
   assert.equal(old.daeun.band?.text??null,i===0?null:s.bands[i-1].nominalBand.text);
   assert.equal(next.daeun.band.text,b.nominalBand.text);
   assert.equal(next.observations.layers.find(l=>l.id==='daeun').pillar.text,b.nominalBand.text);
   assert.deepEqual(next.daeun.activeTransition,b);
   if(i>0)assert.deepEqual(s.bands[i-1].endsBefore,b.startsAt);
  }
  assert.deepEqual(analyzeSaju({birth,birthBasis:'verified-chart',modules:['temporal'],gender,temporal:{target,policy:'temporal-context-v2'}}).modules.temporal.result,x);
 }
});
test('precise policy withholds uncertain birth and rejects unknown policy',()=>{
 const args={...input,gender:'남',policy:'temporal-context-v2'};
 for(const b of [{...birth,hh:null,mm:null},{...birth,period:{start:[11,0],end:[12,59]}}]){
  const x=analyzeTemporalContext({...args,birth:b});
  assert.equal(x.daeun.transition,null);assert.equal(x.daeun.band,null);assert.equal(x.daeun.status,'unavailable');
 }
 assert.equal(analyzeTemporalContext({...args,birthBasis:'provisional-chart'}).observations,null);
 assert.throws(()=>analyzeTemporalContext({...args,policy:'temporal-context-v3'}),{code:'temporal-policy'});
});
test('precise comprehensive module and MCP adapter preserve request policy isolation',async()=>{
 const {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION}=await import('../src/features/service/comprehensive-chart-v1.js');
 const {calculate,selectResult}=await import('../deploy/mcp/engine.mjs');
 const args={birth,birthBasis:'verified-chart',gender:'남',policy:COMPREHENSIVE_CHART_VERSION,preciseTemporalTargets:[target]};
 const x=analyzeComprehensiveChart(args),frame=x.modules.preciseTemporal.frames[0];
 assert.deepEqual(frame,analyzeTemporalContext({...input,gender:'남',policy:'temporal-context-v2'}));
 assert.equal(x.requested.temporalFrames,0);assert.equal(x.requested.preciseTemporalFrames,1);
 assert.equal(x.modules.unified.temporal,null);
 assert.throws(()=>analyzeComprehensiveChart({...args,targets:[target]}),{code:'comprehensive-chart-input'});
 const {timeBasis,...t}=target;
 const via=calculate({birth,birthBasis:'verified-chart',gender:'남',preciseTemporalTargets:[t]});
 const pointer='/modules/preciseTemporal/frames/0/daeun/transition';
 assert.deepEqual(selectResult(via,{pointer}).value,frame.daeun.transition);
 // The comprehensive precise branch already honors birth.period. Preserve
 // that uncertainty in its shared natal month-command evidence as well.
 const uncertain=analyzeComprehensiveChart({...args,birth:{...birth,period:{start:[11,30],end:[12,30]}}});
 assert.equal(uncertain.modules.preciseTemporal.frames[0].daeun.reason,'uncertain-birth-clock');
 const command=uncertain.modules.unified.natal.packet.judgment.ordinaryClassification.command;
 assert.equal(command.availableVariantCount,0);
 assert.deepEqual(command.availableExactStems,[]);
 assert.ok(x.modules.unified.natal.packet.judgment.ordinaryClassification.command.availableVariantCount>0);
});

test('calendar-month projection clamps day at month end without decade drift',async()=>{
 const {projectPreciseDaeun}=await import('../src/features/movement-v6/precise-daeun.js');
 const origin={y:2000,m:1,d:31,hh:12,mm:0,timezone:'Asia/Seoul'};
 const p=projectPreciseDaeun(origin,{minutes:360,direction:'순행',pillars:[{text:'갑자'},{text:'을축'},{text:'병인'}]});
 assert.deepEqual(p.firstStartsAt,{y:2000,m:2,d:29,hh:12,mm:0,timeBasis:basis});
 assert.deepEqual(p.bands[1].startsAt,{y:2010,m:2,d:28,hh:12,mm:0,timeBasis:basis});
 assert.deepEqual(p.bands[2].startsAt,{y:2020,m:2,d:29,hh:12,mm:0,timeBasis:basis});
 const zero=projectPreciseDaeun(origin,{minutes:0,direction:'역행',pillars:[{text:'갑자'}]});
 assert.deepEqual(zero.firstStartsAt,{y:2000,m:1,d:31,hh:12,mm:0,timeBasis:basis});
});

test('precise judgment uses the very same decade and arrival witnesses on both sides',async()=>{
 const {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION}=await import('../src/features/service/comprehensive-chart-v1.js');
 const x=analyzeTemporalContext({...input,gender:'남',policy:'temporal-context-v2'});
 const b=x.daeun.transition.bands[2];
 const args={birth,birthBasis:'verified-chart',gender:'남',policy:COMPREHENSIVE_CHART_VERSION,preciseTemporalTargets:[before(b.startsAt),b.startsAt]};
 const r=analyzeComprehensiveChart(args),j=r.modules.preciseTemporalJudgment;
 assert.equal(j.status,'diagnostic');assert.equal(j.selectionAuthority,false);assert.equal(j.actualImpact,null);
 assert.equal(r.modules.unified.temporal,null);
 for(const [i,f] of j.frames.entries()){
  const raw=r.modules.preciseTemporal.frames[i],band=raw.daeun.band;
  assert.deepEqual(f.daeun,raw.daeun.activeTransition);
  assert.deepEqual(f.ziping.daeun.band,band);
  assert.equal(f.ziping.actualPatternChange,null);
  assert.equal(f.interpretation.actualImpact,null);
  assert.ok(f.ziping.limitations.includes('calendar-month-transition-convention-not-empirical'));
  const layer=f.interpretation.layers.find(l=>l.layer==='daeun');
  assert.equal(layer.pillar,band.text);
  assert.equal(layer.arrivals.find(a=>a.location==='stem').stem,band.stem);
  for(const route of [...layer.newRoutes,...f.interpretation.jointRoutes]){
   for(const p of route.participants.filter(a=>a.actorId==='transit:daeun:stem'))assert.equal(p.stem,band.stem);
  }
 }
 assert.notEqual(j.frames[0].daeun.nominalBand.text,j.frames[1].daeun.nominalBand.text);
 const legacy=analyzeComprehensiveChart({birth,birthBasis:'verified-chart',gender:'남',policy:COMPREHENSIVE_CHART_VERSION});
 assert.equal(legacy.modules.preciseTemporalJudgment,undefined);
 const provisional=analyzeComprehensiveChart({...args,birthBasis:'provisional-chart'});
 assert.equal(provisional.modules.preciseTemporalJudgment.status,'unavailable');
 assert.ok(provisional.modules.preciseTemporalJudgment.frames.every(f=>f.daeun===null&&f.interpretation.layers.length===0&&f.ziping.status==='restricted'));
 const prior=analyzeComprehensiveChart({...args,preciseTemporalTargets:[before(x.daeun.transition.firstStartsAt)]});
 assert.equal(prior.modules.preciseTemporalJudgment.frames[0].daeun,null);
 assert.ok(prior.modules.preciseTemporalJudgment.frames[0].interpretation.layers.every(l=>l.layer!=='daeun'));
});

test('precise narration has resolvable evidence and does not mix short-term layers into annual reading',async()=>{
 const {analyzeComprehensiveChart,analyzeInterpretationNarration,COMPREHENSIVE_CHART_VERSION}=await import('../src/features/service/comprehensive-chart-v1.js');
 const args={birth,birthBasis:'verified-chart',gender:'남',policy:COMPREHENSIVE_CHART_VERSION,preciseTemporalTargets:[target]};
 const x=analyzeComprehensiveChart(args),n=x.modules.preciseTemporalNarration;
 assert.equal(n.selectionAuthority,false);assert.equal(n.actualImpact,null);
 const resolve=(r,path)=>path.slice(1).split('/').reduce((v,k)=>v[k],r);
 for(const f of n.frames){
  assert.ok(f.sections.annual.length);assert.ok(f.sections.shortTerm.length);
  for(const p of f.sections.annual)assert.ok(p.layers.every(l=>['daeun','seun'].includes(l)));
  for(const p of f.sections.shortTerm)assert.ok(p.layers.some(l=>['wolun','ilun'].includes(l)));
  for(const p of [...f.sections.annual,...f.sections.shortTerm]){
   assert.ok(p.text.length&&p.evidencePointers.length);
   for(const ptr of p.evidencePointers)assert.ok(resolve(x,ptr)!=null,ptr);
   if(p.kind==='latent-arrival')for(const ptr of p.evidencePointers)assert.equal(resolve(x,ptr).location,'hidden-stem');
   if(p.kind==='formation-route')for(const ptr of p.evidencePointers)assert.deepEqual(new Set(resolve(x,ptr).requiredTransitLayers),new Set(p.layers));
  }
 }
 const y=analyzeInterpretationNarration(args);
 for(const ptr of y.narration.preciseTemporalFramePointers)assert.ok(resolve(y,ptr));
 assert.deepEqual(y.modules.preciseTemporalNarration,n);
 const legacy=analyzeComprehensiveChart({birth,birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION});
 assert.equal(legacy.modules.preciseTemporalNarration,undefined);
 const restricted=analyzeComprehensiveChart({...args,birthBasis:'provisional-chart'}).modules.preciseTemporalNarration;
 assert.equal(restricted.status,'unavailable');assert.deepEqual(restricted.frames[0].sections,{annual:[],shortTerm:[]});
});
