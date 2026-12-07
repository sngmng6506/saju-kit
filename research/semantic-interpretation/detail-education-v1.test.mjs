import test from 'node:test';
import assert from 'node:assert/strict';
import {listDetailConcepts,getDetailConcept} from '../../src/features/education/detail-catalog-v1.js';
import {getConcept} from 'saju-kit/education';
import {analyzeChartService,CHART_SERVICE_VERSION} from '../../src/features/service/chart-service-v1.js';
test('detail catalog is unique, linked and defensively copied',()=>{
 const a=listDetailConcepts();assert.equal(a.length,new Set(a.map(x=>x.id)).size);
 assert.ok(a.every(x=>getConcept(x.parentConceptId)));
 assert.equal(a.filter(x=>x.category==='stem').length,10);
 assert.equal(a.filter(x=>x.category==='branch').length,12);
 assert.equal(a.filter(x=>x.category==='ten-god').length,10);
 const x=getDetailConcept('stem:갑');x.details.element='bad';assert.equal(getDetailConcept('stem:갑').details.element,'wood');
});
test('chart detail examples retain native positions and conditional boundaries',()=>{
 const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:CHART_SERVICE_VERSION,include:['detailEducation']};
 const r=analyzeChartService(input);const rows=r.modules.detailEducation.concepts;
 assert.ok(rows.find(x=>x.id==='stem:'+r.pillars.day.stem).examples.some(e=>e.data.position==='day'&&e.kind==='observation'));
 assert.ok(rows.filter(x=>x.category==='mechanism').flatMap(x=>x.examples).every(e=>e.kind==='conditional-judgment'));
 assert.ok(rows.find(x=>x.id==='kinship:overview').examples.length===0);
 const partial=analyzeChartService({...input,birth:{y:2000,m:2,d:9}});
 assert.ok(partial.modules.detailEducation.concepts.flatMap(x=>x.examples).every(e=>e.kind==='observation'));
});
