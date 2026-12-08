import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeVirtualTimeline,VIRTUAL_TIMELINE_VERSION,VIRTUAL_BRANCHES_CONVENTION} from 'saju-kit/service';
import {getTemporalPillars} from '../../src/core/temporal-calendar.js';
const opts={policy:VIRTUAL_TIMELINE_VERSION,convention:VIRTUAL_BRANCHES_CONVENTION,birthBasis:'verified-chart',targets:Array.from({length:12},(_,i)=>({y:2020+i,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'})),transitLayers:['daeun','seun','wolun','ilun']};
test('60 charts and 12 years: literal arrival and all layer boundaries',()=>{
 let hits=0,nonvirtual=0,unknown=0;
 for(let i=0;i<60;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeVirtualTimeline({...opts,birth});
 assert.equal(r.frames.length,12);assert.equal(r.transitions.length,11);
 for(const f of r.frames){
 assert.equal(f.layers[0].pillar,null);assert.ok(f.missingLayers.includes('daeun'));
 const t=getTemporalPillars(f.target);
 for(const l of f.layers.slice(1))assert.equal(l.pillar.text,t[l.id].pillar.text);
 assert.equal(f.contacts.length,r.candidates.length*4);
 for(const c of f.contacts){const n=r.candidates.find(x=>x.id===c.candidateId),l=f.layers.find(x=>x.id===c.layer);
 assert.equal(c.matchingBranch,l.pillar?l.pillar.branch===n.branch:null);assert.equal(c.actualImpact,null);
 if(c.matchingBranch){hits++;if(c.kind==='group-completion')nonvirtual++;if(c.kind==='arrival-natal-unknown')unknown++;}
 }
 }
 }
 assert.ok(hits>0);assert.ok(nonvirtual>0);assert.ok(unknown>0);
});
test('scope and order',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0};
 const restricted=analyzeVirtualTimeline({...opts,birth,birthBasis:'provisional-chart'});
 assert.equal(restricted.status,'restricted');assert.deepEqual(restricted.candidates,[]);assert.ok(restricted.frames.every(f=>f.contacts.length===0&&f.layers.every(l=>l.pillar===null)));
 assert.throws(()=>analyzeVirtualTimeline({...opts,birth,targets:[opts.targets[1],opts.targets[0]]}));
 assert.throws(()=>analyzeVirtualTimeline({...opts,birth,transitLayers:['seun','seun']}));
 const r=analyzeVirtualTimeline({...opts,birth,gender:'남'});assert.ok(r.frames.some(f=>f.layers[0].pillar));
});
