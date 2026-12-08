import assert from 'node:assert/strict';
import {observeSourceSeasonalContacts} from './source-seasonal-contact-v1.mjs';
const n={charts:0,restricted:0,groups:0,conditional:0,routes:0,contexts:0,contacts:0,conditionalContacts:0,lost:0,alternativeVisible:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60};
 const r=observeSourceSeasonalContacts({birth,birthBasis:'verified-chart'});
 assert.equal(r.status,'diagnostic');const groups=new Map(r.groups.map(g=>[g.id,g]));
 n.charts++;n.groups+=r.groups.length;n.conditional+=r.groups.filter(g=>g.condition!==null).length;
 for(const w of r.routes){n.routes++;for(const c of w.contexts){n.contexts++;
  const mask=id=>c.edges.some(e=>e.kind==='control'&&e.to===id||e.kind==='combine'&&(e.from===id||e.to===id));
  assert.deepEqual(c.groups.map(g=>g.groupId),r.groups.filter(g=>g.requirements.some(s=>s.visibleIds.some(mask))).map(g=>g.id));
  for(const g of c.groups){const ref=groups.get(g.groupId);assert.equal(g.allExactVisibleBefore,ref.requirements.every(s=>s.visibleIds.length>0));assert.equal(g.allExactVisibleAfterMask,ref.requirements.every(s=>s.visibleIds.some(id=>!mask(id))));assert.equal(g.completeGroupLostUnderMask,g.allExactVisibleBefore&&!g.allExactVisibleAfterMask);
   for(const [j,s] of g.requirements.entries()){const a=ref.requirements[j];assert.deepEqual(s.contactedIds,a.visibleIds.filter(mask));assert.deepEqual(s.remainingIds,a.visibleIds.filter(id=>!mask(id)));assert.deepEqual(s.hiddenIds,a.hiddenIds);n.alternativeVisible+=Number(s.contactedIds.length>0&&s.remainingIds.length>0);}
   n.contacts++;n.conditionalContacts+=Number(ref.condition!==null);n.lost+=Number(g.completeGroupLostUnderMask);
  }
 }}
 const x=observeSourceSeasonalContacts({birth,birthBasis:'provisional-chart'});assert.deepEqual(x.groups,[]);assert.deepEqual(x.routes,[]);n.restricted++;
}
assert.ok(n.contacts>0);console.log('V39_SEASONAL_CONTACT '+JSON.stringify(n));
