import assert from 'node:assert/strict';
import {observeMingliRoleBalance} from './mingli-role-balance-v1.mjs';
const n={charts:0,restricted:0,roles:0,observedRoles:0,actors:0,contexts:0,comparisons:0,sharedRoots:0,hiddenOnly:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60};
 const r=observeMingliRoleBalance({birth,birthBasis:'verified-chart'});
 assert.equal(r.roles.length,6);const actors=new Map(r.actors.map(a=>[a.id,a]));
 assert.equal(r.actualUsefulElement,null);assert.deepEqual(r.daySupport,r.actors.filter(a=>['peer','resource'].includes(a.role)).map(a=>a.id));
 for(const q of r.roles){const own=r.actors.filter(a=>a.role===q.role),ids=new Set(own.map(a=>a.id));
 assert.deepEqual(q.visibleIds,own.filter(a=>a.layer==='visible').map(a=>a.id));assert.deepEqual(q.hiddenIds,own.filter(a=>a.layer==='hidden').map(a=>a.id));
 assert.deepEqual(q.rootPositions,[...new Set(own.flatMap(a=>a.profile.rootPositions))]);assert.deepEqual(q.sharedRootPositions,q.rootPositions.filter(p=>own.filter(a=>a.profile.rootPositions.includes(p)).length>1));
 assert.deepEqual(q.contexts.map(e=>e.edgeId),r.actions.filter(e=>ids.has(e.from)||ids.has(e.to)).map(e=>e.id));
 for(const a of q.occurrences){assert.equal(actors.get(a.actorId).role,q.role);for(const [field,kind,dir] of [['supplyIds','generate','to'],['drainIds','generate','from'],['pressureIds','control','to'],['controlIds','control','from']])assert.deepEqual(a[field],r.actions.filter(e=>e.kind===kind&&e[dir]===a.actorId).map(e=>e.id));}
 assert.equal(q.excessConfirmed,null);assert.equal(q.deficiencyConfirmed,null);n.roles++;n.observedRoles+=Number(q.observed);n.contexts+=q.contexts.length;n.sharedRoots+=q.sharedRootPositions.length;n.hiddenOnly+=Number(!q.visibleIds.length&&q.hiddenIds.length>0);}
 n.charts++;n.actors+=r.actors.length;n.comparisons+=r.comparisons.length;
 const x=observeMingliRoleBalance({birth,birthBasis:'provisional-chart'});assert.deepEqual(x.roles,[]);n.restricted++;
}
assert.deepEqual(observeMingliRoleBalance({birth:{y:1991,m:7,d:12},birthBasis:'verified-chart'}).roles,[]);
console.log('V39_MINGLI_BALANCE '+JSON.stringify(n));
