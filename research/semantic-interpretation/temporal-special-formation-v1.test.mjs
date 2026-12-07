import test from 'node:test';
import assert from 'node:assert/strict';
import {projectTemporalSpecialFormation} from './temporal-special-formation-v1.mjs';
const packet={formation:{family:'follow-wealth'},specialInterpretation:{roles:[{element:'earth',role:'wealth',stance:'useful',actorIds:['visible:month']},{element:'fire',role:'output',stance:'favorable',actorIds:[]},{element:'water',role:'resource',stance:'adverse',actorIds:[]},{element:'metal',role:'officer',stance:'conditional',actorIds:[]}]},followingQuality:[{family:'follow-wealth',qualityHypothesis:'genuine-candidate'}]};
const arrival=(element,stem='무',location='stem')=>({element,stem,location});
const layer=(...arrivals)=>[{layer:'seun',arrivals}];
test('support and opposition remain separate, quality is not changed',()=>{
 const r=projectTemporalSpecialFormation(packet,layer(arrival('earth'),arrival('water','임','hidden-stem')),[])[0];
 assert.equal(r.status,'mixed-review');assert.equal(r.natalQualityHypothesis,'genuine-candidate');
 assert.equal(r.actualFormationChange,null);assert.equal(r.actualQualityChange,null);assert.equal(r.selectionAuthority,false);
 assert.deepEqual(r.signals.map(s=>s.direction),['maintenance-candidate','opposition-candidate']);
});
test('support, opposition and conditional cases',()=>{
 for(const [element,status] of [['earth','maintenance-review'],['water','opposition-review'],['metal','conditional-review']])assert.equal(projectTemporalSpecialFormation(packet,layer(arrival(element)),[])[0].status,status);
});
test('contacts retain exact supportive actor and ordinary or absent input excluded',()=>{
 const contacts=[{kind:'stem-combination-review'}];
 const r=projectTemporalSpecialFormation(packet,layer(arrival('earth')),[{layer:'seun',anchors:[{actorId:'visible:month',contacts},{actorId:'visible:year',contacts}]}])[0];
 assert.deepEqual(r.contacts,[{actorId:'visible:month',kind:'stem-combination-review'}]);
 assert.deepEqual(projectTemporalSpecialFormation({...packet,specialInterpretation:null},layer(arrival('earth')),[]),[]);
 assert.deepEqual(projectTemporalSpecialFormation(packet,[],[]),[]);
});
