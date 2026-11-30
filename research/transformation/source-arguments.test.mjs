import test from 'node:test';
import assert from 'node:assert/strict';
import {buildSourceArguments} from './source-arguments.mjs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';

test('source clause results never grant transformation authority',()=>{
 const saju=chartFromReference(['己酉','丙子','癸未','戊午']);
 const before=JSON.stringify(saju),r=buildSourceArguments({saju});
 const rows=r.clauses.filter(c=>c.candidateId==='day:hour');
 assert.ok(rows.length>0);
 assert.ok(rows.every(c=>c.formationEffect===null));
 assert.equal(r.graph.propositions.find(p=>p.id==='day:hour/formation').status,'unresolved');
 assert.equal(r.decisionAuthority,false);
 assert.equal(JSON.stringify(saju),before);
});
test('earth month disagreement is retained rather than voted away',()=>{
 const saju=chartFromReference(['甲子','庚午','己丑','甲子']);
 const r=buildSourceArguments({saju});
 const rows=r.clauses.filter(c=>c.candidateId==='year:day');
 assert.equal(rows.length,2);
 assert.equal(new Set(rows.map(c=>c.status)).size,2);
 assert.equal(r.comparisons.find(c=>c.candidateId==='year:day').comparison,'different-literal-conditions');
 assert.equal(r.graph.propositions.find(p=>p.id==='year:day/formation').status,'unresolved');
});
test('missing hour cannot promote a positive formation conclusion',()=>{
 const saju=chartFromReference(['甲子','庚午','己丑','甲子']);
 saju.pillars.hour=null;
 const r=buildSourceArguments({saju});
 assert.ok(r.graph.propositions.some(p=>p.kind==='formation'));
 assert.ok(r.graph.propositions.filter(p=>p.kind==='formation').every(p=>p.status==='unresolved'&&p.blocked.includes('visible-stem-coverage-incomplete')));
});
