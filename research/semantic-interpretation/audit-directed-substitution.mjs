import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';
import {compileReplenishmentNetwork} from '../../src/features/pattern/outcome-replenishment-network.js';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
import {positiveProofFrontier} from '../../src/features/pattern/outcome-positive-frontier.js';
const key=(...x)=>JSON.stringify(x);
const {cases}=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-outcome-role-policy-source-v1.json',import.meta.url)));
const pairs={'mao-resource-killing':['hidden:month:경','visible:hour'],'he-killing-resource':['hidden:month:신','visible:hour']};
const rows=[];let parity=0,checks=0;
for(const [id,actors] of Object.entries(pairs)){
 const c=cases.find(x=>x.id===id);
 const saju={pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,{stem:c.pillars[i][0],branch:c.pillars[i][1],text:c.pillars[i]}]))};
 const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION});
 const m=r.efficacyReview.mechanismReview,s=m.groundedSupply;assert.equal(s.status,'diagnostic');
 const as=actors.map(id=>s.occurrences.find(x=>x.id===id));assert.ok(as.every(Boolean));
 // Local one-hop projection only. Separate terminal for each actor's delivery;
 // do not merge hidden occurrence with aggregate branch or allow other routes.
 const nodes=new Map(),links=[],delivery=[];
 for(const a of as){
  nodes.set(a.id,{id:a.id,rootIds:a.directRoot.uncontestedRootIds});
  for(const p of a.paths.filter(p=>a.groundedPathIds.includes(p.id))){
   assert.equal(p.upstream,'observed');assert.equal(p.recipientId,a.id);
   const d='donor:'+p.donor.nodeId;const n={id:d,rootIds:p.donor.groundedRootIds};
   if(nodes.has(d))assert.deepEqual(nodes.get(d),n);else nodes.set(d,n);
   links.push({id:p.id,from:d,to:a.id,kind:'generate'});
  }
  const e=s.actions.find(e=>e.from===a.id&&e.to==='visible:day'&&e.kind==='generate');assert.ok(e);assert.equal(e.effective,null);
  const t='delivery:'+a.id;nodes.set(t,{id:t,rootIds:[]});links.push({id:e.edgeId,from:a.id,to:t,kind:'generate'});delivery.push({actor:a.id,edge:e.edgeId,screen:e.generationScreen,access:e.sourceBasis});
 }
 const ns=[...nodes.values()],targets=delivery.map(d=>'delivery:'+d.actor),cpl=compileReplenishmentNetwork({completeHour:true,nodes:ns,links,targets});assert.equal(cpl.status,'diagnostic');
 const f=positiveProofFrontier(cpl.packet);assert.equal(f.status,'diagnostic');
 const terms=Object.fromEntries(targets.map(t=>[t,f.frontiers.find(x=>x.id===key('replenishment-basis',t)).terms]));
 const variables=cpl.variables.map(v=>v.id),kinds=variables.map(v=>JSON.parse(v)[0]);
 const names=['neither','hiddenOnly','visibleOnly','both'];
 const stats=Object.fromEntries(['all','none','slot-retained','root-access','supply-operation','mixed'].map(k=>[k,Object.fromEntries(names.map(n=>[n,0]))]));
 const singleton=[];const minHiddenOnly=[];let minSize=Infinity;
 for(let mask=0;mask<2**variables.length;mask++){
  const cut=variables.filter((_,i)=>mask&(1<<i)),disabled=new Set(cut);
  const packet={...cpl.packet,evidence:variables.map((id,i)=>({id:'assumption:'+i,propositionId:id,sign:disabled.has(id)?'against':'for',refs:[{owner:'research-assumption',id,field:'state'}],applicability:'complete-only'}))};
  const out=evaluateArguments(packet);assert.equal(out.status,'diagnostic');assert.equal(out.effective,null);assert.equal(out.selectionAuthority,false);
  const supported=targets.map(t=>{const actual=out.judgments.find(j=>j.id===key('replenishment-basis',t)).state==='supported';assert.equal(actual,terms[t].some(term=>term.every(v=>!disabled.has(v))));parity++;return actual;});
  // Independent graph closure from retained, accessible seed roots.
  const reached=new Set(ns.filter(n=>n.rootIds.some(s=>!disabled.has(key('slot-retained',s))&&!disabled.has(key('root-access',n.id,s)))).map(n=>n.id));
  let change=true;while(change){change=false;for(const l of links)if(reached.has(l.from)&&!disabled.has(key('supply-operation',l.id))&&!reached.has(l.to)){reached.add(l.to);change=true;}}
  assert.deepEqual(targets.map(t=>reached.has(t)),supported);
  const outcome=names[Number(supported[0])+2*Number(supported[1])];
  const ks=[...new Set(cut.map(v=>JSON.parse(v)[0]))];const group=ks.length===0?'none':ks.length===1?ks[0]:'mixed';
  stats.all[outcome]++;stats[group][outcome]++;checks++;
  if(cut.length===1)singleton.push({cut:cut.map(JSON.parse),outcome});
  if(outcome==='hiddenOnly'&&cut.length<=minSize){if(cut.length<minSize){minSize=cut.length;minHiddenOnly.length=0;}minHiddenOnly.push(cut.map(JSON.parse));}
 }
 rows.push({chart:id,actors,variables:variables.length,byKind:Object.fromEntries([...new Set(kinds)].map(k=>[k,kinds.filter(x=>x===k).length])),stats,singleton,minHiddenOnly});
}
console.log(JSON.stringify({rows,parity,checks},null,2));
