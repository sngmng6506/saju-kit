import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getSaju,analyzePatternOutcomeV10} from '../../src/index.js';
import {enumerateVisibleMappings,projectHiddenRouteAlternatives as run} from './hidden-route-alternatives-v1.mjs';
const key=JSON.stringify;
const cases=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-outcome-role-policy-source-v1.json',import.meta.url))).cases;
const chart=ps=>({pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,ps[i]?{stem:ps[i][0],branch:ps[i][1],text:ps[i]}:null]))});
const owner=saju=>analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'});
function audit(charts){
 const stats={charts:0,rows:0,mappings:0,ownerMatched:0,coverage:{},rules:{},disruptedMappings:0};
 for(const saju of charts){const r=owner(saju),before=key(r),m=r.efficacyReview.mechanismReview,o=run(saju,r);stats.charts++;
  assert.equal(o.selectionAuthority,false);assert.equal(o.substitutionConfirmed,null);
  for(const row of o.rows){stats.rows++;stats.coverage[row.coverage]=(stats.coverage[row.coverage]??0)+1;const t=stats.rules[row.ruleId]??=[0,0,0];t[0]++;
   const review=r.reviews.find(c=>c.candidateId===row.candidateId),c=m.candidates.find(c=>c.candidateId===row.candidateId),q=review.rules.find(q=>q.id===row.ruleId),w=q?.witnesses.find(w=>w.id===row.witnessId),p=c.roleFlow.mediationContexts.find(p=>p.id===row.witnessId),threat=q?.kind==='rescue'?review.rules.find(t=>t.id===q.threatRuleId).witnesses.find(t=>t.id===w.threatWitnessId):null;
   const edges=[...new Map([...(threat?.edges??[]),...(w?.edges??p.edges)].map(e=>[key([e.kind,e.from,e.to]),e])).values()];
   const ids=[...new Set([...Object.values(row.roles),...edges.flatMap(e=>[e.from,e.to])])].sort();
   const domain=id=>id.startsWith('visible:')?[id]:Object.entries(saju.pillars).filter(([pos,x])=>pos!=='day'&&x?.stem===id.split(':')[2]).map(([pos])=>'visible:'+pos);
   const choices=ids.reduce((a,id)=>a.flatMap(x=>domain(id).map(v=>({...x,[id]:v}))),[{}]);
   const action=e=>m.groundedSupply.actions.find(a=>a.kind===e.kind&&a.from===e.from&&a.to===e.to);
   const expected=choices.filter(x=>new Set(Object.values(x)).size===ids.length&&edges.every(e=>action({...e,from:x[e.from],to:x[e.to]})));
   assert.deepEqual(row.alternatives.map(a=>key(a.actors)).sort(),expected.map(key).sort());
   assert.equal(row.individualEdges.length,edges.length);
   for(const e of edges){const ids=domain(e.from).flatMap(from=>domain(e.to).flatMap(to=>{const a=action({...e,from,to});return a?[a.edgeId]:[]}));assert.deepEqual(row.individualEdges.find(a=>a.actionId===action(e).edgeId).alternatives,[...new Set(ids)].sort());}
   assert.equal(row.coverage,expected.length?'consistent-visible-mapping':row.individualEdges.every(e=>e.alternatives.length)?'edgewise-only':'missing-edge-alternative');
   if(expected.length)t[1]++;
   for(const a of row.alternatives){stats.mappings++;assert.equal(a.effective,null);assert.equal(a.substitutionConfirmed,null);assert.deepEqual(a.actionIds,[...new Set(edges.map(e=>action({...e,from:a.actors[e.from],to:a.actors[e.to]}).edgeId))].sort());
    for(const root of a.rootProvenance){assert.equal(root.visibleId,a.actors[root.hiddenId]);assert.equal(root.rootState,m.rootContext.slots.find(s=>s.id===root.hiddenId).state);}
    stats.disruptedMappings+=Number(a.rootProvenance.some(x=>['clash-exposed','formation-contested'].includes(x.rootState)));
    const roleMatch=(roles,actual)=>Object.keys(roles).length===Object.keys(actual).length&&Object.entries(roles).every(([k,id])=>actual[k]===a.actors[id]);
    const targets=q?q.witnesses.filter(v=>roleMatch(w.roles,v.roles)&&(!threat||roleMatch(threat.roles,review.rules.find(t=>t.id===q.threatRuleId).witnesses.find(t=>t.id===v.threatWitnessId).roles))).map(v=>v.id):c.roleFlow.mediationContexts.filter(v=>v.killingId===a.actors[p.killingId]&&v.resourceId===a.actors[p.resourceId]&&v.dayId===a.actors[p.dayId]).map(v=>v.id);
    assert.deepEqual(a.ownerWitnessIds,targets);if(targets.length){stats.ownerMatched++;t[2]++;}
   }
  }assert.equal(key(r),before);
 }console.log(key(stats));return stats;
}
test('source-development full/partial replay',()=>assert.equal(audit(cases.flatMap(c=>[chart(c.pillars),chart([...c.pillars.slice(0,3),null])])).charts,24));
test('calendar hour-completion replay',()=>{const dates=[{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}];const t=audit(dates.flatMap(b=>[getSaju(b),...Array.from({length:12},(_,i)=>getSaju({...b,hh:2*i,mm:0}))]));assert.equal(t.charts,52);assert.ok(t.mappings>0);});
test('edgewise existence is not coherent path; distinct original actors cannot collapse',()=>{
 const ids=['A','B','C'],edges=[{kind:'control',from:'A',to:'B'},{kind:'control',from:'B',to:'C'}],domains=new Map([['A',['x']],['B',['y','z']],['C',['w']]]),actions=new Map([[key(['control','x','y']),{edgeId:'x>y'}],[key(['control','z','w']),{edgeId:'z>w'}]]);
 assert.deepEqual(enumerateVisibleMappings(ids,edges,domains,actions),[]);
 actions.set(key(['control','y','w']),{edgeId:'y>w'});assert.equal(enumerateVisibleMappings(ids,edges,domains,actions).length,1);
 domains.set('C',['x']);actions.set(key(['control','y','x']),{edgeId:'y>x'});assert.deepEqual(enumerateVisibleMappings(ids,edges,domains,actions),[]);
});
