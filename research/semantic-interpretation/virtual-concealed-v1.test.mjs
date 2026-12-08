import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeVirtualConcealed,projectVirtualConcealed,VIRTUAL_CONCEALED_VERSION,VIRTUAL_BRANCHES_CONVENTION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
import {getSaju,getDayPillar} from '../../src/core/calendar.js';
import {stemCombination} from '../../src/core/relations.js';
const opts={policy:VIRTUAL_CONCEALED_VERSION,convention:VIRTUAL_BRANCHES_CONVENTION,birthBasis:'verified-chart'};
test('240 charts: exact actor-pair and school contact coverage',()=>{
 const seen=new Set();
 for(let i=0;i<240;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%12===0?null:i%23,mm:i%12===0?null:0};
 const p=getSaju(birth).pillars,r=analyzeVirtualConcealed({...opts,birth}),a=r.actors;
 let expected=0;
 for(let x=0;x<a.length;x++)for(let y=x+1;y<a.length;y++){
 const match=!(a[x].layer==='visible'&&a[y].layer==='visible')&&stemCombination(a[x].stem,a[y].stem);
 const c=r.combinations.find(c=>c.actorIds.includes(a[x].id)&&c.actorIds.includes(a[y].id));
 assert.equal(Boolean(c),Boolean(match));if(match){expected++;assert.equal(c.associatedElement,match.associatedElement);assert.equal(c.actualCombination,null);}
 }
 assert.equal(r.combinations.length,expected);
 const k=['year','month','day','hour'].filter(k=>p[k]);let n=0;
 for(let x=0;x<k.length;x++)for(let y=x+1;y<k.length;y++){
 const pair=[p[k[x]].branch,p[k[y]].branch].sort().join(',');
 if(!['인,축','오,해','묘,신'].includes(pair))continue;
 n++;seen.add(pair);const c=r.schoolContacts.find(c=>c.positions.includes(k[x])&&c.positions.includes(k[y]));assert.ok(c);assert.ok(c.combinationIds.length);assert.ok(c.combinationIds.every(id=>r.combinations.some(q=>q.id===id)));
 }
 assert.equal(r.schoolContacts.length,n);
 }
 assert.equal(seen.size,3);
});
test('ordered remote invitation and partial scope',()=>{
 let date;for(let i=1;i<=60;i++){let t=new Date(Date.UTC(2000,0,i)),d={y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate()};if(getDayPillar(d).text==='갑자'){date=d;break;}}
 const birth={...date,hh:0,mm:0};const r=analyzeVirtualConcealed({...opts,birth});assert.equal(r.invitations[0].status,'ordered-pair-observed');assert.equal(r.invitations[0].actualFormation,null);
 assert.equal(analyzeVirtualConcealed({...opts,birth:{...birth,hh:2}}).invitations.length,0);
 const c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});assert.deepEqual(projectVirtualConcealed(c,opts),r);
 const restricted=analyzeVirtualConcealed({...opts,birth,birthBasis:'provisional-chart'});assert.deepEqual(restricted.actors,[]);assert.deepEqual(restricted.invitations,[]);
});
