import assert from 'node:assert/strict';
import {compareFormationLayerCandidates} from '../../src/features/pattern/formation-layer-comparison.js';
export function createLayerComparisonAudit(){
 const z={charts:0,comparisons:0,complete:0,exact:0,budget:0,limited:0,added:0,removed:0,gainedGrounding:0,lostGrounding:0,withNewRescue:0,basisChanges:0,withNewEnumeratedRescue:0,removedThreats:0,states:{},byAddition:{},contextDependent:0,examples:[]};
 function observe(i,frames){
 const packets=new Map(frames.map(p=>[JSON.stringify(p.activeLayers.slice().sort()),p])),lookup=ls=>packets.get(JSON.stringify(ls.slice().sort()));
 const base=lookup([]),d=lookup(['daeun']),s=lookup(['seun']),ds=lookup(['daeun','seun']),pairs=[[base,d,'daeun-alone'],[base,s,'seun-alone'],[d,ds,'seun-with-daeun'],[s,ds,'daeun-with-seun']];
 z.charts++;const changes=new Map();
 for(const [from,to,kind] of pairs){
 if(!from||!to)continue;
 for(const b of to.canonicalCandidates){
 const a=from.canonicalCandidates.find(x=>x.candidateId===b.candidateId);if(!a)throw Error('layer audit candidate mismatch');
 const complete=from.completeHour&&to.completeHour&&!from.missingLayers.length&&!to.missingLayers.length,v=compareFormationLayerCandidates(a,b,{complete});
 const k=z.byAddition[kind]??={rows:0,exact:0,changed:0};z.comparisons++;k.rows++;z.added+=v.addedRoutes.length;z.removed+=v.removedRoutes.length;z.gainedGrounding+=v.groundingChanges.filter(x=>x.toGrounded).length;z.lostGrounding+=v.groundingChanges.filter(x=>!x.toGrounded).length;z.withNewRescue+=Number(v.threatChanges.some(t=>t.gainedGroundedRescueIds.length));z.basisChanges+=v.basisChanges.length;z.withNewEnumeratedRescue+=Number(v.threatChanges.some(t=>t.addedRescueIds.length));z.removedThreats+=v.removedThreatIds.length;
 if(!complete){z.limited++;continue;}z.complete++;
 if(v.paired.status!=='exact'){z.budget++;continue;}z.exact++;k.exact++;
 const states=Object.entries(v.paired.cells).flatMap(([x,row])=>Object.entries(row).filter(([y,n])=>x!==y&&n!=='0').map(([y])=>x+'->'+y)).sort();
 k.changed+=Number(states.length>0);for(const t of states)z.states[t]=(z.states[t]??0)+1;
 const cs=changes.get(b.candidateId)??{};cs[kind]=states;changes.set(b.candidateId,cs);
 if(states.length&&z.examples.length<6)z.examples.push({chartIndex:i,candidateId:b.candidateId,kind,states,added:v.addedRoutes.map(r=>({kind:r.kind,ruleId:r.ruleId})).slice(0,5),paired:v.paired});
 }
 }
 for(const v of changes.values())for(const layer of ['daeun','seun']){
 const alone=v[layer+'-alone'],withOther=v[layer+'-with-'+(layer==='daeun'?'seun':'daeun')];
 if(alone&&withOther&&JSON.stringify(alone)!==JSON.stringify(withOther))z.contextDependent++;
 }
 }
 function finish(){assert.equal(z.charts,240);assert.equal(z.comparisons,z.complete+z.limited);assert.equal(z.complete,z.exact+z.budget);assert.ok(z.exact>0);return z;}
 return {observe,finish};
}
