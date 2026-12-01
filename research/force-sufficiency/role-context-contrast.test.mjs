import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {validateNatalPillars} from '../../src/core/natal.js';
const c=JSON.parse(readFileSync(new URL('./role-context-contrast-v1.json',import.meta.url),'utf8'));
test('contrast inventory preserves author scope, quarantine and independent axes',()=>{
 assert.equal(c.cases.length,10);assert.equal(new Set(c.cases.map(r=>r.pillars.join(' '))).size,10);
 const allowed={'food-control-context':['compatible'],'killing-control-degree':['excessive','shallow'],'day-master-direction':['strong','weak'],'day-master-not-strong':['supported'],'output-role-excess':['supported','opposed']};
 for(const r of c.cases){
  validateNatalPillars(chartFromReference(r.pillars));assert.equal(r.independentEligible,false);
  assert.ok(r.notes&&r.primaryLines&&c.sources.some(s=>s.id===r.sourceId));
  for(const l of r.labels)assert.ok(allowed[l.axis]?.includes(l.value));
 }
 assert.deepEqual(c.cases.filter(r=>!r.labels.length).map(r=>r.id),['X09','X10']);
 const labels=c.cases.flatMap(r=>r.labels);
 assert.equal(labels.filter(l=>l.axis==='killing-control-degree'&&l.value==='excessive').length,4);
 assert.equal(labels.filter(l=>l.axis==='killing-control-degree'&&l.value==='shallow').length,1);
 assert.equal(labels.filter(l=>l.axis==='output-role-excess'&&l.value==='opposed').length,1);
 assert.ok(labels.every(l=>!['element-excess','element-resistance','actual-action-effective'].includes(l.axis)));
});
test('reproduce limited exposure scan exactly without evaluating any prediction',()=>{
 const hanja='甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥',hangul='갑을병정무기경신임계자축인묘진사오미신유술해';
 const norm=p=>p.map(s=>[...s].map(ch=>hangul.includes(ch)?hanja[hangul.indexOf(ch)]:ch).join(''));
 const inventories=c.exposureInventory.map(inv=>{
  const d=JSON.parse(readFileSync(new URL('../../'+inv.path,import.meta.url),'utf8')),rows=[];
  function walk(x){if(!x||typeof x!=='object')return;if(Array.isArray(x)){for(const y of x)walk(y);return;}if(Array.isArray(x.pillars)&&x.pillars.length===4&&x.pillars.every(s=>typeof s==='string'&&s.length===2))rows.push({id:x.id??x.caseId??null,pillars:norm(x.pillars)});for(const y of Object.values(x))walk(y);}
  walk(d);assert.equal(rows.length,inv.records,inv.path);return {path:inv.path,rows};
 });
 for(const r of c.cases){
  const exact=[],near=[];
  for(const inv of inventories)for(const x of inv.rows){const dist=x.pillars.reduce((n,p,i)=>n+(p!==r.pillars[i]),0);if(dist<=1)(dist?near:exact).push({path:inv.path,id:x.id});}
  assert.deepEqual(r.knownExposure,exact,r.id);assert.deepEqual(r.nearExposure,near,r.id);
 }
 console.log('ROLE_CONTEXT_CONTRAST '+JSON.stringify({charts:c.cases.length,labeled:c.cases.filter(r=>r.labels.length).length,exact:c.cases.filter(r=>r.knownExposure.length).length,nearOnly:c.cases.filter(r=>!r.knownExposure.length&&r.nearExposure.length).length,unmatched:c.cases.filter(r=>!r.knownExposure.length&&!r.nearExposure.length).length,independent:0}));
});
