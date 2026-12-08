import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeImageryComposition,projectImageryComposition,IMAGERY_COMPOSITION_VERSION,MANGPAI_IMAGERY_CONVENTION,analyzeImageryRelationsV2,IMAGERY_RELATIONS_V2_VERSION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
import {elementRelation} from '../../src/core/elements.js';
import {stemCombination,branchPairRelations,analyzeBranchGroups} from '../../src/core/relations.js';
const opts={policy:IMAGERY_COMPOSITION_VERSION,convention:MANGPAI_IMAGERY_CONVENTION,birthBasis:'verified-chart'};
test('120 charts: exact relation parity, group completeness and evidence closure',()=>{
 let total=0;
 for(let i=0;i<120;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%12===0?null:i%23,mm:i%12===0?null:0};
 const r=analyzeImageryComposition({...opts,birth});
 assert.deepEqual(r.base,analyzeImageryRelationsV2({...opts,birth,policy:IMAGERY_RELATIONS_V2_VERSION}));
 const byId=new Map(r.base.occurrences.filter(o=>o.layer!=='hidden').map(o=>[o.id,o])),cs=r.compositions;
 assert.equal(new Set(cs.map(c=>c.id)).size,cs.length);
 const slots=r.base.base.imagery.slots.filter(s=>s.available);
 const entry=s=>r.base.base.imagery.entries.find(e=>e.id===s.pillarId).pillar;
 const full=analyzeBranchGroups(slots.map(s=>entry(s).branch));
 for(const g of full){
 const n=g.members.reduce((n,m)=>n*slots.filter(s=>entry(s).branch===m).length,1);
 assert.equal(cs.filter(c=>c.kind===g.type&&c.native.members.join()===g.members.join()).length,n);
 }
 for(let j=0;j<slots.length;j++)for(let k=j+1;k<slots.length;k++){
 const a=slots[j],b=slots[k],p=entry(a),q=entry(b),ids=[a.stemActorId,b.stemActorId];
 assert.equal(cs.some(c=>c.kind==='stem.combine'&&c.occurrenceIds.join()===ids.join()),!!stemCombination(p.stem,q.stem));
 for(const rel of branchPairRelations(p.branch,q.branch)){
 const suppressed=full.some(f=>f.type+'Candidate'===rel.type&&rel.members.every(m=>f.members.includes(m)));
 assert.equal(cs.some(c=>c.kind===rel.type&&c.occurrenceIds.join()===['branch:'+a.position,'branch:'+b.position].join()),!suppressed);
 }
 }
 const nodes=[...byId.values()];
 let edges=0;
 for(let j=0;j<nodes.length;j++)for(let k=j+1;k<nodes.length;k++)if(nodes[j].element!==nodes[k].element)edges++;
 assert.equal(cs.filter(c=>c.kind.startsWith('element-')).length,edges);
 for(const c of cs){
 assert.ok(c.occurrenceIds.every(id=>byId.has(id)));
 assert.deepEqual(c.symbolIds,[...new Set(c.occurrenceIds.map(id=>byId.get(id).symbol))]);
 assert.equal(c.actualImage,null);assert.equal(c.actualTransformation,null);
 if(c.kind.startsWith('element-'))assert.deepEqual(elementRelation(...c.occurrenceIds.map(id=>byId.get(id).element)),{type:c.kind.slice(8),direction:'left-to-right'});
 assert.deepEqual(c.overlappingClashIds,cs.filter(x=>x.kind==='branch.clash'&&x.id!==c.id&&x.occurrenceIds.some(id=>c.occurrenceIds.includes(id))).map(x=>x.id));
 }
 total+=cs.length;
 }
 assert.ok(total>0);console.log('V44_COMPOSITION '+JSON.stringify({charts:120,candidates:total}));
});
test('projection and restrictions',()=>{
 const birth={y:2000,m:2,d:9,hh:12,mm:0};
 const c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 assert.deepEqual(projectImageryComposition(c,opts),analyzeImageryComposition({...opts,birth}));
 const p=analyzeImageryComposition({...opts,birth,birthBasis:'provisional-chart'});assert.deepEqual(p.compositions,[]);
 const s=analyzeImageryComposition({...opts,birth,positions:['month']});assert.ok(s.compositions.every(c=>c.occurrenceIds.every(id=>id.endsWith(':month'))));
 assert.throws(()=>analyzeImageryComposition({...opts,birth,policy:'bad'}));
});
