import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeChartService,CHART_SERVICE_VERSION} from 'saju-kit/service';
import {analyzeKinship} from './kinship-v1.mjs';
import {analyzeKinshipSourceContrasts} from './kinship-source-contrasts-v1.mjs';
import {getSaju} from '../../src/core/calendar.js';
const birth={y:2000,m:2,d:9,hh:12,mm:0};
const run=(extra={})=>analyzeChartService({birth,birthBasis:'verified-chart',policy:CHART_SERVICE_VERSION,include:['relationship'],...extra}).modules.relationship;
test('service preserves existing research source rows and does not choose a winner',()=>{
 const a=run({kinshipConvention:'classical-male-chart'});
 const saju=getSaju(birth),b=analyzeKinship({saju,birthBasis:'verified-chart',convention:'classical-male-chart',policy:'ziping-kinship-relative-v1'});
 assert.deepEqual(a.sources[0],b);
 assert.equal(a.sources[1].source,undefined);
 const female=run({kinshipConvention:'classical-female-chart',relationshipTopic:'marriage'});
 const ref=analyzeKinshipSourceContrasts({saju,birthBasis:'verified-chart',convention:'classical-female-chart'});
 assert.deepEqual(female.sources[0].primary,ref.primary.filter(x=>x.role==='spouse'));
 assert.equal(female.actualFamily,null);assert.equal(female.relationshipQuality,null);
});
test('no implicit convention and missing birth data remain distinct',()=>{
 assert.deepEqual(run().sources,[]);
 const a=run({birth:{y:2000,m:2,d:9},kinshipConvention:'classical-male-chart',relationshipTopic:'children'});
 assert.equal(a.status,'partial');assert.equal(a.palaces[0].available,false);
 assert.equal(run({birthBasis:'provisional-chart'}).status,'restricted');
 assert.throws(()=>run({kinshipConvention:'unknown'}));
});
