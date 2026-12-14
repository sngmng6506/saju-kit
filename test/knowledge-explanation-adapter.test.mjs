import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeFocusedExplanation,FOCUSED_EXPLANATION_VERSION,createExplanationContract,EXPLANATION_CONTRACT_VERSION,validateExplanationResponse} from 'saju-kit/service';
import {bindChartKnowledge} from 'saju-kit/knowledge';
import {supplementExplanation,pairedExplanationInputs} from '../research/semantic-interpretation/v28-knowledge-adapter.mjs';
const make=(birth,birthBasis='verified-chart')=>createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet:analyzeFocusedExplanation({birth,birthBasis,policy:FOCUSED_EXPLANATION_VERSION})});
test('V28 paired inputs preserve native contract and exact occurrence links',()=>{
 const c=make({y:2000,m:2,d:9,hh:12,mm:0}),before=structuredClone(c);
 const pair=pairedExplanationInputs(c,'원국을 설명해 주세요.'),s=pair.B.knowledge,b=bindChartKnowledge(c.packet);
 assert.deepEqual(c,before);assert.deepEqual(pair.A.contract,pair.B.contract);
 assert.deepEqual(s,supplementExplanation(c));assert.ok(s.links.length);
 assert.equal(s.links.length,b.bindings.length);assert.equal(s.unmapped.length,b.unmapped.length);
 const fields={actor:['actors','actorId'],candidate:['units','candidateId'],route:['routes','id'],objective:['objectives','id'],'special-family':['special','family']};
 for(const [i,l] of s.links.entries()){
  const original=b.bindings[i],ref=c.references.find(r=>r.id===l.evidenceId),[field,key]=fields[original.evidenceKind];
  assert.equal(ref.path[1],field);
  const row=field==='special'?c.packet.core[field]:c.packet.core[field][ref.path[2]];
  assert.equal(row[key],original.evidenceId);
  assert.equal(s.nodes.find(n=>n.id===l.knowledgeId).node.key,original.nodeKey);
  assert.equal(l.actualEffect,null);
 }
 assert.equal(s.selectionAuthority,false);
 pair.B.contract.references.length=0;assert.deepEqual(c,before);assert.deepEqual(pair.A.contract,before);
});
test('V28 restricted charts have no catalog evidence',()=>{
 const c=make({y:2000,m:2,d:9},'provisional-chart'),s=supplementExplanation(c);
 assert.equal(c.status,'restricted');assert.deepEqual([s.nodes,s.links,s.unmapped],[[],[],[]]);
});
test('V28 rejects missing and duplicate native occurrences; K cannot replace E citations',()=>{
 const c=make({y:2000,m:2,d:9,hh:12,mm:0}),s=supplementExplanation(c),id=s.links[0].evidenceId;
 const missing=structuredClone(c);missing.references=missing.references.filter(r=>r.id!==id);
 assert.throws(()=>supplementExplanation(missing),/Missing native occurrence/);
 const duplicate=structuredClone(c);duplicate.references.push({...duplicate.references.find(r=>r.id===id),id:'E999999'});
 assert.throws(()=>supplementExplanation(duplicate),/Ambiguous native occurrence/);
 const result=validateExplanationResponse(c,{claims:[{kind:'structural',text:'example',evidenceIds:[s.nodes[0].id]}],limitationsAcknowledged:true});
 assert.equal(result.valid,false);assert.ok(result.issues.some(i=>i.code==='unknown-reference'));
});

test('temporal supplement preserves exact nested paths and native reference authority',async()=>{
 const {supplementTemporalKnowledge}=await import('../research/semantic-interpretation/temporal-knowledge-adapter.mjs');
 const {getKnowledgeGraph}=await import('saju-kit/knowledge');
 const c=make({y:2000,m:2,d:9,hh:12,mm:0});
 // Synthetic contract projection isolates join semantics; not a natal prediction fixture.
 const rule=getKnowledgeGraph().nodes.find(n=>n.kind==='mechanism').id;
 c.packet.temporal={knowledge:{temporalStatus:'diagnostic',scope:'conditional-temporal-knowledge',layers:[{layer:'daeun',arrivals:[{tenGod:'정관'},{tenGod:'정관'}],existingChanges:[{ruleId:rule}],newRoutes:[{ruleId:rule,requiredTransitLayers:['daeun']}]}],jointRoutes:[{ruleId:rule,requiredTransitLayers:['daeun','seun']}]}};
 c.references.push({id:'E999999',kind:'temporal',path:['temporal','knowledge']});
 const before=structuredClone(c),s=supplementTemporalKnowledge(c);
 assert.deepEqual(c,before);assert.deepEqual(s,supplementTemporalKnowledge(c));
 assert.equal(s.links.length,5);assert.equal(s.nodes.length,2);
 assert.deepEqual(s.links.at(-1).layers,['daeun','seun']);
 for(const l of s.links){assert.equal(l.evidenceId,'E999999');assert.equal(l.actualImpact,null);const row=l.path.reduce((v,k)=>v[k],c.packet);const n=s.nodes.find(n=>n.id===l.knowledgeId).node;assert.equal(row.tenGod??row.ruleId,n.id);}
 assert.equal(s.selectionAuthority,false);
 const missing=structuredClone(c);missing.references.pop();assert.throws(()=>supplementTemporalKnowledge(missing),/temporal reference/);
 const duplicate=structuredClone(c);duplicate.references.push({...duplicate.references.at(-1),id:'E999998'});assert.throws(()=>supplementTemporalKnowledge(duplicate),/temporal reference/);
 c.packet.temporal.knowledge.layers[0].arrivals.push({tenGod:'unknown'});assert.equal(supplementTemporalKnowledge(c).unmapped.length,1);
 const restricted=make({y:2000,m:2,d:9},'provisional-chart');assert.deepEqual(supplementTemporalKnowledge(restricted).links,[]);
});

test('temporal supplement native calendar panel conserves every occurrence',async()=>{
 const {supplementTemporalKnowledge}=await import('../research/semantic-interpretation/temporal-knowledge-adapter.mjs');
 const {getKnowledgeGraph}=await import('saju-kit/knowledge');
 const keys=new Set(getKnowledgeGraph().nodes.map(n=>n.key));
 const counts={cases:0,diagnostic:0,restricted:0,outOfScope:0,arrival:0,existing:0,single:0,joint:0,mapped:0,unmapped:0};
 for(const y of [1980,1990,2000])for(const m of [1,4,7,10])for(const gender of ['남','여'])for(const targetYear of [2026,2036]){
  const birth={y,m,d:15,hh:12,mm:0},target={y:targetYear,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'};
  const c=createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet:analyzeFocusedExplanation({birth,target,gender,birthBasis:'verified-chart',topics:['temporal'],policy:FOCUSED_EXPLANATION_VERSION})});
  const before=structuredClone(c),s=supplementTemporalKnowledge(c),t=c.packet.temporal?.knowledge;
  counts.cases++;assert.deepEqual(c,before);
  if(t?.temporalStatus!=='diagnostic'||t.scope!=='conditional-temporal-knowledge'||c.status==='restricted'){
   counts.outOfScope++;assert.deepEqual([s.nodes,s.links,s.unmapped],[[],[],[]]);continue;
  }
  counts.diagnostic++;
  const expected=[];
  const add=(row,kind,path,layers,context)=>expected.push({id:kind==='ten-god'?row.tenGod:row.ruleId,kind,path,layers,context});
  for(const [i,l] of t.layers.entries()){
   const p=['temporal','knowledge','layers',i];
   l.arrivals.forEach((a,j)=>add(a,'ten-god',[...p,'arrivals',j],[l.layer],'arrival'));
   l.existingChanges.forEach((r,j)=>add(r,'mechanism',[...p,'existingChanges',j],[l.layer],'existing'));
   l.newRoutes.forEach((r,j)=>add(r,'mechanism',[...p,'newRoutes',j],r.requiredTransitLayers,'single'));
  }
  t.jointRoutes.forEach((r,j)=>add(r,'mechanism',['temporal','knowledge','jointRoutes',j],r.requiredTransitLayers,'joint'));
  const observed=[...s.links.map(l=>({...l,kind:s.nodes.find(n=>n.id===l.knowledgeId).node.kind,id:s.nodes.find(n=>n.id===l.knowledgeId).node.id})),...s.unmapped];
  assert.equal(observed.length,expected.length);assert.equal(new Set(observed.map(l=>JSON.stringify(l.path))).size,expected.length);
  const index=new Map(observed.map(l=>[JSON.stringify(l.path),l]));
  for(const e of expected){const l=index.get(JSON.stringify(e.path));assert.ok(l);assert.equal(l.kind,e.kind);assert.equal(l.id,e.id);assert.deepEqual(l.layers,e.layers);assert.equal(l.context,e.context);assert.equal(l.actualImpact,null);assert.deepEqual(c.references.find(r=>r.id===l.evidenceId).path,['temporal','knowledge']);assert.equal(Boolean(l.knowledgeId),keys.has(JSON.stringify([e.kind,e.id])));counts[e.context]++;}
  counts.mapped+=s.links.length;counts.unmapped+=s.unmapped.length;
  assert.equal(new Set(s.nodes.map(n=>n.node.key)).size,s.nodes.length);
 }
 for(const birth of [{y:2000,m:2,d:9},{y:2000,m:2,d:9,hh:12,mm:0}]){
  const c=createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet:analyzeFocusedExplanation({birth,birthBasis:'provisional-chart',policy:FOCUSED_EXPLANATION_VERSION})});
  assert.deepEqual(supplementTemporalKnowledge(c).links,[]);counts.restricted++;
 }
 assert.equal(counts.cases,48);assert.ok(counts.diagnostic>0&&counts.arrival>0&&counts.mapped>0);
 assert.equal(counts.mapped+counts.unmapped,counts.arrival+counts.existing+counts.single+counts.joint);
 console.log('TEMPORAL_BINDING_AUDIT '+JSON.stringify(counts));
});

test('unified supplement conserves separate occurrences and deduplicates only catalog nodes',async()=>{
 const {supplementUnifiedKnowledge}=await import('../research/semantic-interpretation/v28-unified-knowledge-adapter.mjs');
 const {supplementTemporalKnowledge}=await import('../research/semantic-interpretation/temporal-knowledge-adapter.mjs');
 const counts={cases:0,separateNodes:0,unionNodes:0,links:0,unmapped:0,separateBytes:0,unionBytes:0};
 for(const y of [1980,1990,2000])for(const m of [1,4,7,10])for(const gender of ['남','여'])for(const targetYear of [2026,2036]){
  const birth={y,m,d:15,hh:12,mm:0},target={y:targetYear,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'};
  const c=createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet:analyzeFocusedExplanation({birth,target,gender,birthBasis:'verified-chart',topics:['temporal'],policy:FOCUSED_EXPLANATION_VERSION})});
  const before=structuredClone(c),n=supplementExplanation(c),t=supplementTemporalKnowledge(c),u=supplementUnifiedKnowledge(c);
  assert.deepEqual(c,before);assert.deepEqual(u,supplementUnifiedKnowledge(c));
  assert.equal(u.nodes.length,new Set([...n.nodes,...t.nodes].map(x=>x.node.key)).size);
  assert.equal(u.links.length,n.links.length+t.links.length);assert.equal(u.unmapped.length,n.unmapped.length+t.unmapped.length);
  for(const [scope,s] of [['natal',n],['temporal',t]]){
   const normalize=(links,nodes)=>links.map(({knowledgeId,...l})=>({...l,node:nodes.find(x=>x.id===knowledgeId).node}));
   assert.deepEqual(normalize(u.links.filter(l=>l.scope===scope).map(({scope,...l})=>l),u.nodes),normalize(s.links,s.nodes));
   assert.deepEqual(u.unmapped.filter(l=>l.scope===scope).map(({scope,...l})=>l),s.unmapped);
  }
  counts.cases++;counts.separateNodes+=n.nodes.length+t.nodes.length;counts.unionNodes+=u.nodes.length;counts.links+=u.links.length;counts.unmapped+=u.unmapped.length;
  counts.separateBytes+=Buffer.byteLength(JSON.stringify({natal:n,temporal:t}));counts.unionBytes+=Buffer.byteLength(JSON.stringify(u));
 }
 assert.equal(counts.cases,48);assert.ok(counts.unionNodes<counts.separateNodes);
 for(const [birth,basis] of [[{y:2000,m:2,d:9},'provisional-chart'],[{y:2000,m:2,d:9,hh:12,mm:0},'verified-chart']]){
  const c=make(birth,basis),u=supplementUnifiedKnowledge(c);assert.equal(u.temporalStatus,'out-of-scope');assert.ok(u.links.every(l=>l.scope==='natal'));if(basis==='provisional-chart')assert.deepEqual([u.nodes,u.links,u.unmapped],[[],[],[]]);
 }
 console.log('UNIFIED_KNOWLEDGE_AUDIT '+JSON.stringify(counts));
});

test('presentation evidence index conserves every reference and native coverage group',async()=>{
 const {indexExplanationEvidence}=await import('../research/semantic-interpretation/v28-evidence-index.mjs');
 const {buildExplanationCoverage}=await import('saju-kit/service');
 const counts={cases:0,references:0,reviewReferences:0,requiredMemberships:0};
 for(const [birth,birthBasis] of [[{y:2000,m:2,d:9,hh:12,mm:0},'verified-chart'],[{y:1990,m:7,d:15,hh:6,mm:0},'verified-chart'],[{y:2000,m:2,d:9},'provisional-chart']])for(const topics of [['overview'],['pattern','useful'],['methods'],['career'],['temporal']]){
  const c=createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet:analyzeFocusedExplanation({birth,birthBasis,topics,target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남',policy:FOCUSED_EXPLANATION_VERSION})});
  const before=structuredClone(c),v=indexExplanationEvidence(c),rows=v.sections.flatMap(s=>s.rows),coverage=buildExplanationCoverage(c);
  assert.deepEqual(c,before);assert.deepEqual(v,indexExplanationEvidence(c));
  assert.deepEqual(rows.map(r=>r.evidenceId).sort(),c.references.map(r=>r.id).sort());
  for(const g of coverage.groups)assert.deepEqual(rows.filter(r=>r.groups.some(x=>x.id===g.id&&x.level===g.level)).map(r=>r.evidenceId).sort(),[...g.evidenceIds].sort());
  for(const r of c.references.filter(r=>r.path[0]==='core'&&['conflictReview','conditions','alternatives','recoveryLinks'].includes(r.path[1])))assert.ok(v.sections.find(s=>s.id==='review-conditions').rows.some(x=>x.evidenceId===r.id&&x.labels.includes(r.path[1])));
  if(c.status==='restricted')assert.deepEqual(v.sections.map(s=>s.id),['scope']);
  assert.equal(v.selectionAuthority,false);counts.cases++;counts.references+=rows.length;counts.reviewReferences+=v.sections.find(s=>s.id==='review-conditions')?.rows.length??0;counts.requiredMemberships+=rows.reduce((n,r)=>n+r.groups.filter(g=>g.level==='required').length,0);
 }
 assert.equal(counts.cases,15);assert.ok(counts.reviewReferences>0);
 console.log('EVIDENCE_INDEX_AUDIT '+JSON.stringify(counts));
});

test('question payload tuple transport preserves native contract and editorial occurrences',async()=>{
 const {buildQuestionPayload,reviewQuestionPayloadResponse}=await import('../research/semantic-interpretation/v28-question-payload.mjs');
 const {supplementUnifiedKnowledge}=await import('../research/semantic-interpretation/v28-unified-knowledge-adapter.mjs');
 const {buildExplanationCoverage}=await import('saju-kit/service');
 const counts={cases:0,refs:0,links:0,originalBytes:0,compactBytes:0};
 for(const [birth,birthBasis] of [[{y:2000,m:2,d:9,hh:12,mm:0},'verified-chart'],[{y:1990,m:7,d:15,hh:6,mm:0},'verified-chart'],[{y:2000,m:2,d:9},'provisional-chart']])for(const topics of [['overview'],['pattern','useful'],['methods'],['career'],['temporal']]){
  const c=createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet:analyzeFocusedExplanation({birth,birthBasis,topics,target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남',policy:FOCUSED_EXPLANATION_VERSION})});
  const before=structuredClone(c),u=supplementUnifiedKnowledge(c),q=buildQuestionPayload(c),k=q.payload.knowledge;
  assert.deepEqual(c,before);assert.deepEqual(q.payload.contract,c);assert.deepEqual(q,buildQuestionPayload(c));assert.deepEqual(q.omittedEvidenceIds,[]);
  assert.deepEqual(k.nodes.map(([id,node])=>({id,node})),u.nodes);
  assert.deepEqual(k.links.map(([scope,knowledgeId,evidenceId,path,layers,context])=>({scope,knowledgeId,evidenceId,...(scope==='temporal'?{path,layers,context,actualImpact:null}:{actualEffect:null})})),u.links);
  assert.deepEqual(k.unmapped.map(([scope,evidenceId,kind,id,path,layers,context])=>({scope,evidenceId,kind,id,...(scope==='temporal'?{path,layers,context,actualImpact:null}:{})})),u.unmapped);
  const required=new Set(buildExplanationCoverage(c).groups.filter(g=>g.level==='required').flatMap(g=>g.evidenceIds));
  assert.deepEqual([...q.requiredEvidenceIds].sort(),[...required].sort());
  const response={claims:[{kind:'limitation',text:'example',evidenceIds:['E1']}],limitationsAcknowledged:true};
  assert.deepEqual(reviewQuestionPayloadResponse(c,response).structural,validateExplanationResponse(c,response));
  counts.cases++;counts.refs+=c.references.length;counts.links+=u.links.length;counts.originalBytes+=Buffer.byteLength(JSON.stringify({contract:c,knowledge:u}));counts.compactBytes+=Buffer.byteLength(JSON.stringify(q.payload));
 }
 assert.equal(counts.cases,15);console.log('QUESTION_PAYLOAD_AUDIT '+JSON.stringify(counts));
});

test('integrated explanation preserves same-turn authority and bounded repair',async()=>{
 const {createIntegratedExplanation,INTEGRATED_EXPLANATION_VERSION}=await import('../research/semantic-interpretation/v28-integrated-explanation.mjs');
 const input={policy:INTEGRATED_EXPLANATION_VERSION,birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',gender:'남',target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}};
 const good=c=>({claims:c.references.map(r=>({kind:r.kind,text:'structural test only',evidenceIds:[r.id]})).slice(0,100),limitationsAcknowledged:true});
 for(const transport of ['objects','tuples']){
  const s=createIntegratedExplanation({...input,transport});
  assert.throws(()=>JSON.stringify(s));
  const need=s.ask('올해 운세');assert.equal(need.status,'needs-review');assert.equal(need.route.status,'target-confirmation-required');assert.equal(need.payload,null);
  const a=s.select(['temporal']);assert.equal(a.status,'ready');assert.ok(a.payload.knowledge.links.length);
  const b=s.ask('격국');assert.equal(b.status,'ready');assert.equal(s.review(a.turn,{}).status,'superseded');
  const original=structuredClone(b.payload.contract);
  b.payload.contract.references.length=0;
  assert.equal(s.review(b.turn,{}).status,'repair-requested');
  assert.equal(s.review(b.turn,good(original)).status,'ready-for-semantic-review');
  assert.equal(s.review(b.turn,{}).status,'superseded');
  const d=s.select(['pattern']);assert.equal(s.review(d.turn,{}).status,'repair-requested');assert.equal(s.review(d.turn,{}).status,'incomplete');assert.equal(s.finish(d.turn),false);
  const e=s.select(['pattern']);assert.equal(s.finish(e.turn),true);assert.equal(s.review(e.turn,{}).status,'superseded');
  s.dispose();assert.equal(s.disposed,true);assert.throws(()=>s.ask('격국'));
 }
 const r=createIntegratedExplanation({...input,birth:{y:2000,m:2,d:9},birthBasis:'provisional-chart'});
 const a=r.select(['pattern']);assert.equal(a.payload.contract.status,'restricted');assert.deepEqual(a.payload.knowledge.links,[]);r.dispose();
 assert.throws(()=>createIntegratedExplanation({...input,transport:'unknown'}));
});

test('public integrated preview is the same implementation as the research bridge',async()=>{
 const pub=await import('saju-kit/service'),bridge=await import('../research/semantic-interpretation/v28-integrated-explanation.mjs');
 assert.equal(pub.createIntegratedExplanation,bridge.createIntegratedExplanation);
 const s=pub.createIntegratedExplanation({policy:pub.INTEGRATED_EXPLANATION_VERSION,birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart'});
 const a=s.select(['pattern']);assert.equal(a.status,'ready');assert.ok(a.payload.knowledge.nodes.length);s.dispose();
});
