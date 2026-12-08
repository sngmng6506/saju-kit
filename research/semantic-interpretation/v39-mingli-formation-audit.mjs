import assert from 'node:assert/strict';
import {observeMingliFormation} from './mingli-formation-v1.mjs';
import {getSaju} from 'saju-kit';
const n={charts:0,calendarPartial:0,restricted:0,one:0,two:0,earthPartial:0,hiddenAdmixture:0};
for(let i=0;i<360;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60};
 const r=observeMingliFormation({birth,birthBasis:'verified-chart'});
 if(r.status==='restricted'){assert.equal(getSaju(birth).pillars.hour,null);n.calendarPartial++;continue;}
 assert.equal(Object.values(r.two.counts).reduce((a,b)=>a+b),8);assert.equal(r.two.structuralCandidate,Object.values(r.two.counts).filter(x=>x===4).length===2);
 assert.equal(r.one.structuralCandidate,r.one.patterns.some(g=>g.scope!=='not-observed'));assert.equal(r.actualFormation,null);
 n.charts++;n.one+=Number(r.one.structuralCandidate);n.two+=Number(r.two.structuralCandidate);n.earthPartial+=r.one.patterns.filter(g=>g.scope==='earth-partial-review').length;n.hiddenAdmixture+=Number(r.two.structuralCandidate&&r.two.hiddenOtherElements.length>0);
 if(i<60){const x=observeMingliFormation({birth,birthBasis:'provisional-chart'});assert.equal(x.one,null);assert.equal(x.two,null);n.restricted++;}
}
// Constructed pillar-level controls: valid sexagenary pairs, not asserted calendar births.
const chart=(pairs)=>({pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,{stem:pairs[i][0],branch:pairs[i][1],text:pairs[i]}]))});
const a=observeMingliFormation({saju:chart(['갑인','을묘','갑진','병오']),birthBasis:'verified-chart'});assert.ok(a.one.patterns.some(g=>g.kind==='seasonal'&&g.scope==='full-branch-set'));
const b=observeMingliFormation({saju:chart(['갑인','을묘','병오','정사']),birthBasis:'verified-chart'});assert.equal(b.two.structuralCandidate,true);assert.equal(b.two.relation.type,'generate');assert.equal(b.actualFormation,null);
const c=observeMingliFormation({saju:chart(['갑인','을묘','경신','신유']),birthBasis:'verified-chart'});assert.equal(c.two.structuralCandidate,true);assert.equal(c.two.relation.type,'control');assert.ok(c.two.contacts.length);
const d=observeMingliFormation({saju:chart(['무진','기축','무술','기미']),birthBasis:'verified-chart'});assert.ok(d.one.patterns.some(g=>g.scope==='full-branch-set'));
console.log('V39_MINGLI '+JSON.stringify(n));
