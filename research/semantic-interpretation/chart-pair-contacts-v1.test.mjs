import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeChartPairContacts,CHART_PAIR_CONTACTS_VERSION} from '../../src/features/compatibility/chart-pair-contacts-v1.js';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeCrossChartRelations} from '../../src/core/natal-relations.js';
const left={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart'},right={birth:{y:1995,m:11,d:17,hh:16,mm:0},birthBasis:'verified-chart'};
const run=(l=left,r=right)=>analyzeChartPairContacts({left:l,right:r,policy:CHART_PAIR_CONTACTS_VERSION});
test('native cross contacts are preserved and all matrix links resolve',()=>{
 const a=run(),c=a.contacts,original=analyzeCrossChartRelations({left:getSaju(left.birth),right:getSaju(right.birth)});
 assert.equal(c.pairs.length,16);
 assert.deepEqual(c.pairs.map(({id,leftPillarId,rightPillarId,actorPairIds,effective,...p})=>p),original.pairs);
 const ids=new Set(a.pairs.map(p=>p.id));
 for(const p of c.pairs)assert.ok(p.actorPairIds.every(id=>ids.has(id)));
 assert.equal(c.pairs.flatMap(p=>p.actorPairIds).length,a.pairs.length);
 assert.ok(c.pairs.every(p=>p.branchSignals.every(s=>s.type!=='branch.selfPunishment')));
});
test('mixed witnesses resolve distinct branch members and preserve own membership',()=>{
 const a=run(),c=a.contacts,byId=new Map(c.occurrences.map(o=>[o.id,o]));
 for(const g of c.crossGroups){
  assert.equal(g.effective,null);assert.equal(g.transformationConfirmed,null);
  for(const w of g.witnesses){assert.deepEqual(w.map(id=>byId.get(id).branch),g.members);assert.equal(new Set(w.map(id=>byId.get(id).side)).size,2);}
  for(const side of ['left','right'])assert.equal(g.ownMembership[side],c.natal[side].groups.some(x=>x.type===g.type&&JSON.stringify(x.members)===JSON.stringify(g.members)));
  assert.equal(g.requiresBothCharts,!g.ownMembership.left&&!g.ownMembership.right);
 }
 const b=run(right,left);assert.deepEqual(c.crossGroups.map(g=>g.id).sort(),b.contacts.crossGroups.map(g=>g.id).sort());
});
test('partial and restricted scope and repetition',()=>{
 const a=run({...left,birth:{y:2000,m:2,d:9}});assert.equal(a.contacts.pairs.length,12);
 assert.equal(a.status,'partial');assert.equal(a.references.find(r=>r.side==='left'&&r.position==='hour').contactIds.length,0);
 assert.equal(run({...left,birthBasis:'provisional-chart'}).contacts,null);
 const b=run(left,left);assert.ok(b.contacts.pairs.filter(p=>p.left===p.right).every(p=>p.repeatedBranch));
});
