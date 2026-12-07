import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewFollowingQuality} from './following-quality-v1.mjs';

const actor=(id,role,roots=[],contested=[],contacts=[])=>({id,role,uncontestedRootIds:roots,contestedRootIds:contested,contacts});
const day=actor('day','day'),wealth=actor('wealth','wealth',['w']);
const resource=actor('resource','resource');
const control={id:'wealth>resource',from:'wealth',to:'resource',kind:'control',sourceBasis:'direct-root-observed',relativeProfile:'left-evidence-dominates',blockers:[]};
const scope=(actors,actions=[])=>({status:'diagnostic',actors:[day,...actors],actions,day:{id:'day',uncontestedRootIds:[],contestedRootIds:[]}});
const formation=(status='review',family=null)=>({family,candidates:[{family:'follow-wealth',status}]});
const read=(x,f=formation())=>reviewFollowingQuality(x,f)[0];

test('clean preferred structure is a genuine candidate, not actual quality',()=>{
 const x=read(scope([wealth]),formation('preferred-candidate','follow-wealth'));
 assert.equal(x.qualityHypothesis,'genuine-candidate');
 assert.equal(x.actualQuality,null);
 assert.equal(x.selectionAuthority,false);
 assert.equal(x.selectedFamily,true);
});
test('rootless opposition alone cannot establish false following',()=>{
 assert.equal(read(scope([wealth,resource])).qualityHypothesis,null);
 const r=read(scope([wealth,resource],[control]));
 assert.equal(r.qualityHypothesis,'false-follow-candidate');
 assert.equal(r.selectedFamily,false);
 assert.equal(r.actualQuality,null);
 assert.deepEqual(r.evidence[0].controlIds,[control.id]);
});
test('retained roots, blocked or nondominant control prevent promotion',()=>{
 const rooted=actor('resource','resource',['r']);
 assert.equal(read(scope([wealth,rooted],[control])).status,'retained-opposition');
 for(const edge of [{...control,blockers:['contact']},{...control,relativeProfile:'mixed-evidence'},{...control,sourceBasis:'hidden-access-review'}]){
  assert.equal(read(scope([wealth,resource],[edge])).qualityHypothesis,null);
 }
});
test('day root, missing hour, provisional inputs and unsupported families',()=>{
 const s=scope([wealth]);s.day.uncontestedRootIds=['d'];s.actors[0]=actor('day','day',['d']);
 assert.equal(read(s).status,'retained-opposition');
 for(const status of ['partial','provisional'])assert.deepEqual(reviewFollowingQuality({status},formation()),[]);
 assert.deepEqual(reviewFollowingQuality(scope([wealth]),{family:null,candidates:[{family:'huaqi',status:'review'}]}),[]);
});
test('opposition is scoped to formation family: rooted peer does not veto output',()=>{
 const s=scope([actor('peer','peer',['p']),actor('output','output',['o'])]);
 const [r]=reviewFollowingQuality(s,{family:'follow-output',candidates:[{family:'follow-output',status:'preferred-candidate'}]});
 assert.equal(r.qualityHypothesis,'genuine-candidate');
 assert.deepEqual(r.evidence,[]);
});
