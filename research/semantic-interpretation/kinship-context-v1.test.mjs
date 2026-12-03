import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeKinshipContext} from './kinship-context-v1.mjs';
import {analyzeKinship} from './kinship-v1.mjs';
import {analyzeKinshipSourceContrasts} from './kinship-source-contrasts-v1.mjs';
import {reviewFormationScope} from '../special-formation/formation-scope-v1.mjs';
const p=text=>({stem:text[0],branch:text[1],text});
const chart=ps=>({pillars:Object.fromEntries(['year','month','day','hour'].map((k,i)=>[k,ps[i]?p(ps[i]):null]))});
const policies=[['ziping-kinship-relative-v1','classical-male-chart'],['sanming-kinship-absolute-v1','classical-male-chart'],['kinship-source-contrasts-v1','classical-male-chart'],['kinship-source-contrasts-v1','classical-female-chart']];
const totals={runs:0,actorLinks:0,roleRefs:0,localRefs:0,sharedActors:0,sharedRoots:0,contestedSharedRootRefs:0,missingPalaces:0,unknownMappings:0};
function inspect(saju,policy,convention,birthBasis='verified-chart'){
 const args={saju,policy,convention,birthBasis},before=JSON.stringify(args),b=analyzeKinshipContext(args),{source:s,formation:f,review:r}=b;
 assert.deepEqual(s,policy===policies[2][0]?analyzeKinshipSourceContrasts(args):analyzeKinship(args));assert.deepEqual(f,reviewFormationScope(args));
 assert.equal(JSON.stringify(args),before);assert.equal(r.decisionAuthority,false);assert.equal(r.actualFamily,null);assert.equal(r.relationshipQuality,null);
 if(birthBasis==='provisional-chart'){for(const k of ['actorLinks','roles','sharedActors','sharedRootSlots'])assert.equal(r[k],null);return b;}
 const actors=new Map(f.actors.map(a=>[a.id,a])),source=new Map(s.actors.map(a=>[a.id,a]));
 const links=new Map(r.actorLinks.map(a=>[a.sourceActorId,a.actorId]));
 assert.equal(links.size,actors.size);assert.equal(new Set(links.values()).size,actors.size);
 for(const l of r.actorLinks){
  const a=actors.get(l.actorId),q=source.get(l.sourceActorId);
  assert.equal(a.tenGod,q.tenGod);assert.equal(a.position,q.position);assert.equal(a.hiddenRole,q.hiddenRole??null);
  assert.equal(l.effective,null);
  assert.deepEqual(l.incomingActionIds,f.actions.filter(e=>e.to===a.id).map(e=>e.id));assert.deepEqual(l.outgoingActionIds,f.actions.filter(e=>e.from===a.id).map(e=>e.id));
 }
 for(const x of r.roles){
  const q=s[x.sourceRef.owner][x.sourceRef.index];
  assert.equal(x.role,q.role);assert.equal(x.observed,q.observed);assert.equal(x.effective,null);assert.equal(x.actualPerson,null);assert.equal(x.relationshipQuality,null);
  const expected=x.sourceRef.owner==='roles'?s.actors.filter(a=>q.visibleIds.includes(a.id)||q.hiddenIds.includes(a.id)).map(a=>a.id):q.actorIds;
  assert.deepEqual(x.actorIds,expected===null?null:expected.map(k=>links.get(k)));
  assert.deepEqual(x.palaceContexts.map(c=>c.position),s.palaces.filter(p=>(p.roleIds??p.roles).includes(x.role)).map(p=>p.position));
  assert.deepEqual(x.samePalaceActorIds,x.actorIds===null?null:x.actorIds.filter(k=>x.palaceContexts.some(p=>p.position===actors.get(k).position)));
  assert.ok((x.actorIds??[]).every(k=>actors.get(k).role!=='day'));
  for(const c of x.palaceContexts){const p=s.palaces.find(p=>p.position===c.position);assert.equal(c.available,p.available);assert.equal(c.effective,null);if(!p.available){assert.equal(c.contactRefs,null);totals.missingPalaces++;}else assert.deepEqual(c.contactRefs,(p.contacts??p.branchContacts).map((q,i)=>({position:c.position,index:i,left:q.left,right:q.right})));}
  if(x.actorIds===null)totals.unknownMappings++;
  totals.roleRefs+=x.actorIds?.length??0;totals.localRefs+=x.samePalaceActorIds?.length??0;
 }
 for(const x of r.sharedActors){assert.equal(x.independentSupplyConfirmed,null);assert.deepEqual(x.roleIds,r.roles.filter(q=>q.actorIds?.includes(x.actorId)).map(q=>q.id));assert.ok(x.roleIds.length>1);}
 const used=[...new Set(r.roles.flatMap(x=>x.actorIds??[]))],roots=new Set(used.flatMap(k=>[...actors.get(k).uncontestedRootIds,...actors.get(k).contestedRootIds]));
 for(const rootId of roots){
  const refs=used.flatMap(actorId=>['uncontested','contested'].filter(state=>actors.get(actorId)[state+'RootIds'].includes(rootId)).map(state=>({actorId,state})));
  const row=r.sharedRootSlots.find(x=>x.rootId===rootId);
  if(refs.length>1){assert.deepEqual(row.refs,refs);assert.equal(row.independentSupplyConfirmed,null);assert.equal(actors.get(rootId).layer,'hidden');totals.contestedSharedRootRefs+=refs.filter(x=>x.state==='contested').length;}else assert.equal(row,undefined);
 }
 totals.runs++;totals.actorLinks+=r.actorLinks.length;totals.sharedActors+=r.sharedActors.length;totals.sharedRoots+=r.sharedRootSlots.length;
 return b;
}
for(const [i,day] of [...'갑을병정무기경신임계'].entries())test(day+' source locality and exact action bindings',()=>{
 const saju=chart(['갑자','을묘',day+(i%2?'축':'자'),'경신']);
 for(const [policy,convention] of policies)inspect(saju,policy,convention);
});
test('repeated visible stems and shared physical root are not independent supply',()=>{
 const saju=chart(['갑자','갑인','경신','갑오']),{review:r}=inspect(saju,...policies[0]);
 const wood=r.actorLinks.filter(x=>x.actorId.startsWith('visible:')&&['year','month','hour'].includes(x.position));
 assert.equal(wood.length,3);assert.equal(new Set(wood.map(x=>x.actorId)).size,3);
 assert.ok(r.sharedRootSlots.some(x=>x.refs.filter(a=>wood.some(w=>w.actorId===a.actorId)).length>=2));
});
test('palace contact without role-star and role-star outside palace remain distinct',()=>{
 // Wu contains hidden Ji, the male Jia spouse symbol; use Yin instead.
 const saju=chart(['무인','임신','갑인','병인']),{review:r,source}=inspect(saju,...policies[2]);
 const fallback=r.roles.find(x=>x.clause==='jia-yi-ren-mother-fallback');assert.equal(fallback.condition,true);
 assert.equal(fallback.effective,null);assert.ok(fallback.actorIds.length);
 const conflict=r.roles.find(x=>x.clause==='same-polarity-parent-alternative');assert.equal(conflict.actorIds,null);assert.equal(conflict.samePalaceActorIds,null);
 const spouse=r.roles.find(x=>x.role==='spouse'&&x.scope==='primary');assert.ok(spouse.palaceContexts[0].contactRefs.some(c=>source.palaces.find(p=>p.position===c.position).branchContacts[c.index].signals.length));assert.equal(spouse.observed,false);assert.deepEqual(spouse.actorIds,[]);
 const father=r.roles.find(x=>x.role==='father');assert.ok(father.actorIds.some(k=>!father.samePalaceActorIds.includes(k)));
});
test('partial, provisional, actual calendar and explicit policy',()=>{
 const saju=chart(['무인','임신','갑오',null]);
 for(const [p,c] of policies){inspect(saju,p,c);inspect(saju,p,c,'provisional-chart');inspect(getSaju({y:2000,m:6,d:15,hh:12,mm:0}),p,c);}
 assert.throws(()=>analyzeKinshipContext({saju,birthBasis:'verified-chart',policy:'unknown',convention:'classical-male-chart'}),/unsupported/);
});
test.after(()=>console.log('E1_CONTEXT_TOTALS '+JSON.stringify(totals)));
