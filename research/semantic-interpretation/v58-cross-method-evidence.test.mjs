import test from 'node:test';
import assert from 'node:assert/strict';
import {indexCrossMethodIdentities,encodeCrossMethodEvidence,decodeCrossMethodEvidence} from '../../src/features/pattern/formation-cross-method-evidence.js';
test('exact ID dictionary is lossless after JSON roundtrip including reserved prefix and key strings',()=>{
 const id='route-with-long-exact-occurrence-identity-and-rule-reference',raw={decision:{routeId:id,values:Array(20).fill(id),role:'support','~0':'~0'},bodyUse:{routeId:id,literal:'~literal',nullValue:null},mangpai:{routeId:id}};
 const index={identities:[{id,kinds:['route']}],directedLinks:[]},q=encodeCrossMethodEvidence(raw,index);
 assert.equal(q.encoding,'id-dictionary');assert.equal(q.metrics.sharedRouteIds,1);assert.ok(q.metrics.encodedBytes<q.metrics.rawBytes);
 assert.deepEqual(decodeCrossMethodEvidence(JSON.parse(JSON.stringify(q))),{...raw,directedLinks:[]});
 const bad=structuredClone(q);bad.sections.decision.routeId='~unknown';assert.throws(()=>decodeCrossMethodEvidence(bad));
 const small=encodeCrossMethodEvidence({decision:{routeId:'x'}},{identities:[{id:'x',kinds:['route']}],directedLinks:[]});assert.equal(small.encoding,'plain');assert.equal(small.metrics.encodedBytes,small.metrics.rawBytes);
});
test('link only exact directed edge occurrences and preserve native IDs separately',()=>{
 const edge={id:'formation-edge',fromActorId:'a',toActorId:'b',kind:'control'};
 const packet={canonicalCandidates:[{candidateId:'c',routes:[{id:'r',roles:{controller:'a',target:'b'}}]}],interactionCandidates:[{candidateId:'c',footprints:[{routeId:'r',edges:[edge]}]}],legacy:{hidden:[{id:'root'}]}};
 const views={mangpai:{review:{rows:[{workId:'w',edges:[{...edge,edgeId:'native-edge',routeIds:['r']},{fromActorId:'b',toActorId:'a',kind:'control',edgeId:'reverse',routeIds:[]}]}]}}};
 const x=indexCrossMethodIdentities(packet,'c',views);assert.equal(x.directedLinks.length,1);assert.deepEqual(x.directedLinks[0].mangpaiEdgeIds,['native-edge']);assert.equal(x.directedLinks[0].formationEdgeId,'formation-edge');assert.equal(x.directedLinks[0].actualEffect,null);
 const bad=structuredClone(views);bad.mangpai.review.rows[0].edges[1].routeIds=['r'];assert.throws(()=>indexCrossMethodIdentities(packet,'c',bad));
});

 test('undefined fields survive JSON roundtrip in plain and dictionary formats without replacing explicit nulls',()=>{
 const id='route-with-long-exact-occurrence-identity-and-rule-reference';
 for(const many of [false,true]){
 const raw={decision:{edgeId:undefined,state:undefined,actualEffect:null,values:[undefined,null,...(many?Array(20).fill(id):[])]},bodyUse:{missing:undefined,routeId:id}};
 const q=encodeCrossMethodEvidence(raw,{identities:[{id,kinds:['route']}],directedLinks:[]});
 assert.equal(q.encoding,many?'id-dictionary':'plain');assert.deepEqual(decodeCrossMethodEvidence(JSON.parse(JSON.stringify(q))),{...raw,directedLinks:[]});
 assert.equal(q.undefinedPaths.length,4);
 const bad=structuredClone(q);bad.undefinedPaths.push(['decision','values',99]);assert.throws(()=>decodeCrossMethodEvidence(bad));
 const duplicate=structuredClone(q);duplicate.undefinedPaths.push(q.undefinedPaths[0]);assert.throws(()=>decodeCrossMethodEvidence(duplicate));
 }
 });
