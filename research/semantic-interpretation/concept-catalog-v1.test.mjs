import test from 'node:test';
import assert from 'node:assert/strict';
import {getConcept,listConcepts} from '../../src/features/education/concept-catalog-v1.js';
test('catalog ids and learning graph are complete and acyclic',()=>{
 const rows=listConcepts(),ids=new Set(rows.map(x=>x.id));
 assert.equal(rows.length,25);assert.equal(ids.size,rows.length);
 const active=new Set(),done=new Set();
 function visit(id){
  assert.ok(ids.has(id));assert.ok(!active.has(id),'prerequisite cycle: '+id);
  if(done.has(id))return;
  active.add(id);
  const c=getConcept(id);
  for(const r of c.relatedConcepts)assert.ok(ids.has(r));
  for(const p of c.prerequisites)visit(p);
  active.delete(id);done.add(id);
 }
 for(const id of ids)visit(id);
});
test('catalog is immutable across callers and rejects unknown concepts',()=>{
 const a=getConcept('pattern');a.prerequisites.push('bad');
 assert.ok(!getConcept('pattern').prerequisites.includes('bad'));
 assert.equal(getConcept('constructor'),null);
});
