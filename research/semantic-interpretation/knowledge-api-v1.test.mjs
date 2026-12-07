import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeKnowledge,CHART_KNOWLEDGE_VERSION} from 'saju-kit/knowledge';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:CHART_KNOWLEDGE_VERSION};
test('public output levels and domain selection preserve profile identity',()=>{
 const results=Object.fromEntries(['profile','summary','compact','full'].map(detail=>[detail,analyzeKnowledge({...input,detail,domains:['career']})]));
 assert.equal(results.summary.result.headline,results.profile.result.headline);
 assert.deepEqual(results.compact.result.profile,results.profile.result);
 assert.deepEqual(results.full.result.profile,results.profile.result);
 for(const a of Object.values(results))assert.equal(a.result.empiricallyValidated,false);
 assert.ok(results.profile.result.domains.every(d=>d.id==='career'));
 assert.ok(Object.keys(results.full.result.domainKnowledge.domains).every(d=>d==='career'));
 assert.equal('judgment' in results.summary.result,false);
 assert.equal('judgment' in results.compact.result,false);
 assert.equal('judgment' in results.full.result,true);
 assert.throws(()=>analyzeKnowledge({...input,detail:'invalid'}));
 assert.throws(()=>analyzeKnowledge({...input,domains:['invalid']}));
 assert.throws(()=>analyzeKnowledge({...input,domains:['career','career']}));
});
test('restricted and temporal public output preserves boundaries',()=>{
 const a=analyzeKnowledge({...input,birth:{y:2000,m:2,d:9}});
 assert.equal(a.result.status,'restricted');
 assert.equal(a.result.structure,null);
 const t=analyzeKnowledge({...input,target:{y:2027,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남',domains:[]});
 assert.equal(t.scope,'temporal');
 assert.deepEqual(t.result.domains,[]);
 assert.ok(t.result.temporal);
});
