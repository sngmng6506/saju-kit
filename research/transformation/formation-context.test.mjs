import test from 'node:test';
import assert from 'node:assert/strict';
import {observeTransformationContext} from './formation-context.mjs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';

test('day-hour combination preserves candidate identity and unresolved authority',()=>{
 const saju=chartFromReference(['己酉','丙子','癸未','戊午']);
 const before=JSON.stringify(saju),r=observeTransformationContext({saju});
 const c=r.candidates.find(x=>x.candidateId==='day:hour');
 assert.ok(c);assert.equal(c.target,'fire');
 assert.equal(c.month.seasonElement,'water');
 assert.equal(c.month.commandResolved,false);
 assert.deepEqual(c.generatingProfiles.map(p=>p.element),['wood']);
 assert.deepEqual(c.controllingProfiles.map(p=>p.element),['water']);
 assert.ok(c.participantRoots.some(p=>p.position==='day'));
 assert.ok(c.participantRoots.some(p=>p.position==='hour'));
 assert.equal(c.formationStatus,'unresolved');
 assert.equal(r.decisionAuthority,false);
 assert.equal(JSON.stringify(saju),before);
});
test('missing hour is not silently completed',()=>{
 const saju=chartFromReference(['己酉','丙子','癸未','戊午']);
 saju.pillars.hour=null;
 const r=observeTransformationContext({saju});
 assert.equal(r.competition.coverage.visibleStemPairsComplete,false);
 assert.ok(r.candidates.every(c=>c.completeness.hour===false&&c.formationStatus==='unresolved'));
 assert.ok(!r.candidates.some(c=>c.candidateId.includes('hour')));
});
test('all observed stem candidates have one context and no positive authority',()=>{
 const saju=chartFromReference(['壬申','壬子','戊午','乙卯']);
 const r=observeTransformationContext({saju});
 assert.deepEqual(r.candidates.map(c=>c.candidateId),r.competition.candidates.map(c=>c.id));
 assert.ok(r.candidates.every(c=>c.decisionAuthority===false&&c.completeness.mechanism===false));
});
