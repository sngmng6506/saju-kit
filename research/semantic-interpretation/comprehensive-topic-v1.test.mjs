import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION,selectComprehensiveTopicEvidence,resolveComprehensiveTopicEvidence,COMPREHENSIVE_TOPIC_VERSION,comprehensiveTopics,selectUnifiedTopicEvidence,UNIFIED_TOPIC_VERSION,expandClassicalPatterns} from 'saju-kit/service';
const policy=COMPREHENSIVE_TOPIC_VERSION;
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)];
const birthFor=i=>({y:1970+(i*17)%50,m:1+(i*7)%12,d:8+(i*11)%18,hh:(i*5+3)%23,mm:0});
const resolve=(o,path)=>path.reduce((v,k)=>v[k],o);
const select=(r,topic,opts={})=>selectComprehensiveTopicEvidence(r,{policy,topic,...opts});
test('every reference resolves to exact original value; topic closure and duplicate provenance',()=>{
 const sizes={},savings={},count={charts:0,packets:0,references:0,uniqueValues:0,sharedLinks:0,nativeLinks:0,routeChecks:0,restricted:0};
 for(let i=0;i<24;i++){
 const birth=birthFor(i);if(i%8===0){birth.hh=null;birth.mm=null;}
 const r=analyzeComprehensiveChart({birth,birthBasis:i%8===7?'provisional-chart':'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,age:30,gender:'남',...(i%6===2?{targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},{y:2026,m:7,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}]}:{})});
 const roots={comprehensive:r,unified:r.modules.unified,cycles:r.modules.cycles,classical:r.modules.classicalPatterns,'classical-expanded':expandClassicalPatterns(r.modules.classicalPatterns)};
 for(const topic of comprehensiveTopics){
  const p=select(r,topic);
  assert.equal(new Set(p.references.map(x=>x.id)).size,p.references.length);
  assert.equal(new Set(p.values.map(x=>JSON.stringify(x))).size,p.values.length);
  assert.equal(p.actualOutcome,null);assert.equal(p.semanticValidation,false);
  const ids=new Set(p.references.map(x=>x.id));
  for(const q of p.references){assert.deepEqual(resolveComprehensiveTopicEvidence(p,q.id),resolve(roots[q.source],q.path));count.references++;}
  for(const link of p.links){
   assert.ok(link.evidenceIds.every(id=>ids.has(id)));assert.equal(link.independentEvidence,false);
   if(link.kind==='exact-shared-observation'){const [a,b]=link.evidenceIds.map(id=>p.references.find(q=>q.id===id));assert.equal(a.valueIndex,b.valueIndex);count.sharedLinks++;}
   if(link.kind==='exact-native-route'){const [row,native]=link.evidenceIds.map(id=>resolveComprehensiveTopicEvidence(p,id));assert.equal(native.id,link.routeId);assert.ok(row.analysis.witnesses.some(w=>w.routeRefs.some(ref=>ref.candidateId===native.candidateId&&ref.ruleId===native.ruleId&&ref.witnessId===native.witnessId&&ref.state===native.state)));count.nativeLinks++;}
  }
  if(!['classical','cycles','shinsal'].includes(topic)){
   const old=selectUnifiedTopicEvidence(roots.unified,{policy:UNIFIED_TOPIC_VERSION,topic});
   for(const ref of old.evidence){const q=p.references.find(q=>q.source==='unified'&&JSON.stringify(q.path)===JSON.stringify(ref.path));assert.ok(q);assert.deepEqual(p.values[q.valueIndex],ref.value);}
  }
  if(topic==='classical'&&r.status!=='restricted'){
   const native=roots.unified.natal.packet;
   const linked=roots['classical-expanded'].patterns.filter(x=>x.status==='native-route-linked');
   if(linked.length)for(const [j,route] of native.routes.entries()){const q=p.references.find(x=>x.source==='unified'&&JSON.stringify(x.path)===JSON.stringify(['natal','packet','routes',j]));assert.ok(q);assert.deepEqual(p.values[q.valueIndex],route);count.routeChecks++;}
  }
  if(r.status==='restricted'){assert.ok(p.references.every(q=>['limitation','structural'].includes(q.kind)));assert.ok(p.references.every(q=>['comprehensive','unified'].includes(q.source)));count.restricted++;}
  if(r.status!=='restricted'){(sizes[topic]??=[]).push(bytes(p));(savings[topic]??=[]).push(1-bytes(p)/bytes(r));}
  count.uniqueValues+=p.values.length;count.packets++;
 }
 count.charts++;
 }
 assert.ok(count.nativeLinks>0);assert.ok(count.sharedLinks>0);
 console.log('V41_TOPIC '+JSON.stringify({...count,medianBytes:Object.fromEntries(Object.entries(sizes).map(([k,v])=>[k,median(v)])),medianSaving:Object.fromEntries(Object.entries(savings).map(([k,v])=>[k,median(v)]))}));
});
test('specific patterns, cycle subsets, frame selection and invalid input',()=>{
 const target={y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
 const r=analyzeComprehensiveChart({birth:birthFor(3),birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,includeNonMatches:true,targets:[target,{...target,m:7}]});
 const c=select(r,'classical',{patternIds:['food-controls-killing']});assert.ok(c.coverage.patternIds.includes('food-controls-killing'));
 assert.ok(c.coverage.patternIds.length<55);
 const s=select(r,'cycles',{cycleModules:['nayinTaiyuan']});assert.deepEqual(s.coverage.cycleModules,['nayinTaiyuan']);assert.ok(s.references.filter(q=>q.source==='cycles'&&q.path[0]==='modules').every(q=>q.path[1]==='nayinTaiyuan'));
 const t=select(r,'temporal',{frameIndices:[1]});assert.deepEqual(t.frameIndices,[1]);assert.ok(t.references.every(q=>q.source!=='unified'||q.path[0]!=='temporal'||q.path[1]!=='frames'||q.path[2]===1));
 for(const opts of [{topic:'bad'},{topic:'cycles',cycleModules:['bad']},{topic:'classical',patternIds:['missing']},{topic:'classical',frameIndices:[0]},{topic:'overview',patternIds:['food-controls-killing']}])assert.throws(()=>selectComprehensiveTopicEvidence(r,{policy,...opts}));
 assert.equal(resolveComprehensiveTopicEvidence(c,'missing'),null);const b=structuredClone(c);b.references[0].valueIndex=-1;assert.throws(()=>resolveComprehensiveTopicEvidence(b,b.references[0].id));
 const old=structuredClone(c);resolveComprehensiveTopicEvidence(c,c.references.find(q=>q.kind==='symbolic').id).status='mutated';assert.deepEqual(c,old);
});
