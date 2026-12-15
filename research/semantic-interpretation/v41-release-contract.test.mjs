import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {cpus} from 'node:os';
import {getSaju,solarTermInstant,solarToLunar,SajuError} from 'saju-kit/calendar';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION,selectComprehensiveTopicEvidence,COMPREHENSIVE_TOPIC_VERSION,comprehensiveTopics,resolveComprehensiveTopicEvidence,expandClassicalPatterns} from 'saju-kit/service';
const policy=COMPREHENSIVE_CHART_VERSION;
const analyze=(birth,options={})=>analyzeComprehensiveChart({birth,birthBasis:'verified-chart',policy,...options});
const select=(r,topic,options={})=>selectComprehensiveTopicEvidence(r,{policy:COMPREHENSIVE_TOPIC_VERSION,topic,...options});
const measure=xs=>{const a=[...xs].sort((x,y)=>x-y),q=p=>a[Math.ceil(p*a.length)-1];return {n:a.length,mean:a.reduce((s,x)=>s+x,0)/a.length,p50:q(.5),p95:q(.95),p99:q(.99),max:a.at(-1)};};
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
const target={y:2100,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
const shift=(t,n)=>{const d=new Date(Date.UTC(t.y,t.m-1,t.d,t.hh,t.mm+n));return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),hh:d.getUTCHours(),mm:d.getUTCMinutes()};};
test('240 deterministic calendar charts; complete, missing-hour, provisional and sampled timelines',()=>{
 const lat={},sizes={},topicLat=[],topicBytes=[],coverage=new Set(),families={},topicCounts={},count={charts:0,complete:0,partial:0,restricted:0,frames:0,patterns:0,refs:0};
 const record=(obj,k,v)=>(obj[k]??=[]).push(v);
 // Separate warmup from measurements; no external service, no cold import cost.
 analyze({y:2001,m:5,d:15,hh:12,mm:0});
 for(let i=0;i<240;i++){
  const month=i%12+1,y=1970+((Math.floor(i/12)*37+month*17)%130),d=10+((i*19+Math.floor(i/12)*7)%17);
  let birth={y,m:month,d,hh:(i*7+3)%23,mm:(i*13)%60,timezone:'Asia/Tokyo'};
  if(i%4!==0)delete birth.timezone;
  if(i%9===0){birth.hh=null;birth.mm=null;}
  // Avoid Korean DST ambiguity by using modern Korean dates for that subset.
  if(!birth.timezone&&birth.y<1990)birth.y+=30;
  if(i%11===1){delete birth.timezone;const l=solarToLunar(birth.y,birth.m,birth.d);birth={...birth,y:l.year,m:l.month,d:l.day,calendar:'lunar',leapMonth:l.leap};}
  const expected=getSaju(birth);
  const restricted=i%13===0,temporal=i%12===5&&!restricted;
  const options={birthBasis:restricted?'provisional-chart':'verified-chart',...(temporal?{targets:[{...target,m:5},target],cycleTarget:target,gender:'남'}:{}),...(i%7===1?{age:25,gender:'여'}:{})};
  const start=performance.now(),r=analyze(birth,options),elapsed=performance.now()-start;
  const group=restricted?'restricted':temporal?'two-frame':r.completeHour?'natal-complete':'natal-partial';
  record(lat,group,elapsed);record(sizes,group,bytes(r));
  assert.deepEqual(r.modules.unified.chart.pillars,expected.pillars);
  assert.equal(r.completeHour,expected.pillars.hour!==null);
  assert.equal(r.selectionAuthority,false);assert.equal(r.actualOutcome,null);
  assert.equal(r.modules.classicalPatterns.catalogSize,55);
  assert.equal(r.modules.classicalPatterns.summary.evaluated,restricted?0:55);
  assert.equal(r.modules.cycles.completeHour,r.completeHour);
  assert.equal(r.modules.unified.temporal?.frames.length??0,temporal?2:0);
  assert.equal(r.requested.minorLuck,options.age!==undefined);
  const pattern=expandClassicalPatterns(r.modules.classicalPatterns);
  if(!restricted)assert.deepEqual(pattern.chart.pillars,expected.pillars);
  else{assert.equal(r.status,'restricted');assert.equal(pattern.chart,null);assert.deepEqual(pattern.patterns,[]);assert.deepEqual(r.modules.cycles.derivedLinks,[]);}
  const topic=temporal?'temporal':comprehensiveTopics[i%comprehensiveTopics.length];
  topicCounts[topic]=(topicCounts[topic]??0)+1;
  const t=performance.now(),p=select(r,topic);topicLat.push(performance.now()-t);topicBytes.push(bytes(p));
  const roots={comprehensive:r,unified:r.modules.unified,cycles:r.modules.cycles,classical:r.modules.classicalPatterns,'classical-expanded':pattern};
  for(const ref of p.references){assert.deepEqual(resolveComprehensiveTopicEvidence(p,ref.id),ref.path.reduce((v,k)=>v[k],roots[ref.source]));count.refs++;}
  if(restricted)assert.ok(p.references.every(q=>['limitation','structural'].includes(q.kind)));
  else coverage.add(expected.pillars.day.stem+'/'+expected.pillars.month.branch);
  const f=r.modules.unified.natal.packet.status;families[f]=(families[f]??0)+1;
  count.charts++;count.complete+=Number(r.completeHour);count.partial+=Number(!r.completeHour);count.restricted+=Number(restricted);count.frames+=r.modules.unified.temporal?.frames.length??0;count.patterns+=pattern.patterns.length;
 }
 console.log('V41_RELEASE '+JSON.stringify({...count,dayMonthPairs:coverage.size,families,topicCounts,node:process.version,cpu:cpus()[0]?.model,latencyMs:Object.fromEntries(Object.entries(lat).map(([k,v])=>[k,measure(v)])),jsonBytes:Object.fromEntries(Object.entries(sizes).map(([k,v])=>[k,measure(v)])),topicLatencyMs:measure(topicLat),topicJsonBytes:measure(topicBytes)}));
});
test('calendar boundary and error codes preserved, no guessed hour or temporal basis',()=>{
 const accepted=[{y:1900,m:1,d:1,hh:12,mm:0},{y:2100,m:12,d:31,hh:12,mm:0},{y:1955,m:4,d:15,hh:12,mm:0},{y:1987,m:6,d:15,hh:12,mm:0},{y:1970,m:1,d:1,hh:0,mm:0,timezone:'Asia/Tokyo'}];
 for(const y of [2000,2016,2024])for(const idx of [0,2,4,6,8,10,12,14,16,18,20,22]){
  const t=solarTermInstant(y,idx);
  accepted.push(shift(t,-1),shift(t,0),shift(t,1));
 }
 // Every boundary uses the native calendar contract as oracle, including
 // explicitly unsupported 23:xx / range cases. Not independent ephemeris validation.
 let ok=0,rejected=0;
 for(const b of accepted){
  let c;try{c=getSaju(b);}catch(e){assert.ok(e instanceof SajuError);assert.throws(()=>analyze(b),x=>x instanceof SajuError&&x.code===e.code);rejected++;continue;}
  const r=analyze(b);assert.deepEqual(r.modules.unified.chart.pillars,c.pillars);ok++;
 }
 const invalid=[
  [{y:1899,m:12,d:31},'range'],[{y:2101,m:1,d:1},'range'],[{y:2000,m:2,d:30},'date'],
  [{y:2000,m:2,d:4},'time-required'],[{y:2000,m:1,d:1,hh:23,mm:30},'day-boundary'],
  [{y:2000,m:1,d:1,hh:12},'time'],[{y:2000,m:1,d:1,timezone:'UTC'},'timezone'],
  [{y:1969,m:6,d:1,timezone:'Asia/Tokyo'},'timezone-range'],[{y:2016,m:5,d:1,calendar:'lunar',leapMonth:true},'lunar-date'],
  [{y:2000,m:1,d:1,options:{trueSolarTime:true}},'option-open']
 ];
 for(const [b,code] of invalid)assert.throws(()=>analyze(b),e=>e instanceof SajuError&&e.code===code);
 const birth={y:2000,m:1,d:2,hh:12,mm:0};
 assert.throws(()=>analyze(birth,{targets:[{...target,timeBasis:undefined}]}),e=>e.code==='temporal-time-basis');
 assert.throws(()=>analyze(birth,{targets:[target,target]}),e=>e.code==='temporal-explanation-timeline-order');
 assert.throws(()=>analyze(birth,{targets:[target,{...target,m:5}]}),e=>e.code==='temporal-explanation-timeline-order');
 console.log('V41_BOUNDARIES '+JSON.stringify({calendarCases:accepted.length,accepted:ok,nativeRejected:rejected,explicitInvalid:invalid.length,temporalInvalid:3}));
});

 test('Korean fixed 30 minute correction reaches comprehensive natal and temporal modules',()=>{
 const birth={y:2000,m:1,d:1,hh:23,mm:0};
 const target={y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
 const r=analyze(birth,{gender:'남',age:28,targets:[target],cycleTarget:target});
 assert.equal(r.completeHour,true);
 assert.equal(r.modules.unified.chart.pillars.day.text,'무오');
 assert.equal(r.modules.unified.chart.pillars.hour.text,'계해');
 assert.deepEqual(r.modules.unified.chart.pillars,getSaju(birth).pillars);
 assert.equal(r.modules.unified.temporal.frames.length,1);
 assert.equal(r.modules.cycles.completeHour,true);
 assert.deepEqual(expandClassicalPatterns(r.modules.classicalPatterns).chart.pillars,getSaju(birth).pillars);
});
