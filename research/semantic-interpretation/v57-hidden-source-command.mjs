import {joinProjectionDomain} from './v57-projection-domain.mjs';
import {reviewHiddenSourceCommand} from '../../src/features/pattern/hidden-source-command.js';
export {reviewHiddenSourceCommand};
const key=JSON.stringify,inc=(o,k)=>o[k]=(o[k]??0)+1;
function bucket(){return {rows:0,states:{},blockers:{},novel:0,novelByKind:{},novelByFamily:{},novelByRule:{},sourceRoles:{},novelSourceRoles:{},exactContexts:0,modeStableContexts:0,exactButProjectionGrounded:0,sourceStates:{}}}
function add(b,row,family,projected){
 b.rows++;inc(b.states,row.state);for(const x of row.blockers)inc(b.blockers,x);
 for(const s of row.sources)inc(b.sourceRoles,s.role);
 for(const s of row.bySource)inc(b.sourceStates,key([s.sourceId,s.state]));
 if(row.variants.some(v=>v.exact)){b.exactContexts++;if(projected?.alternatives.some(a=>a.state==='projected-route-grounded'))b.exactButProjectionGrounded++;}
 if(row.bySource.some(s=>s.state==='all-listed-modes-exact'))b.modeStableContexts++;
 if(row.novelContext){b.novel++;inc(b.novelByKind,row.kind);inc(b.novelByFamily,family);inc(b.novelByRule,row.ruleId);for(const s of row.sources)inc(b.novelSourceRoles,s.role);}
}
export function createHiddenSourceCommandAudit(){
 const all=bucket(),current=bucket(),chartPresence={hiddenSource:0,novel:0};let charts=0;
 return {observeChart(result){
 const classical=result.transit.base.base.base,v3=classical.resource.base.synthesis.comparison.interaction.synthesis.base,access=v3.hidden.transit.access,cap=access.capacity;
 let seen=false,novel=false;
 for(const f of cap.frames){
 const raw=cap.v2.review.pattern.frames[f.index];
 for(const [j,s] of f.scenarios.entries()){
 const h=access.frames[f.index].scenarios[j],p=v3.hidden.frames[f.index].scenarios[j],command=v3.command.frames[f.index].scenarios[j];
 if([h,p,command].some(q=>key(q.activeLayers)!==key(s.activeLayers)))throw Error('hidden command scope mismatch');
 const scope={complete:s.completeScope,profiles:s.profiles,hidden:h.hidden};
 for(const c of s.candidates){
 const rc=raw.candidates.find(x=>x.candidateId===c.candidateId),pc=p.candidates.find(x=>x.candidateId===c.candidateId);
 if(!rc||!pc)throw Error('hidden command candidate missing');
 for(const {original:w,projected} of joinProjectionDomain(c,pc,rc,h.hidden)){
 const row=reviewHiddenSourceCommand(w,projected,scope,command);if(!row)continue;
 add(all,row,rc.family,projected);if(j===f.scenarios.length-1)add(current,row,rc.family,projected);
 seen=true;if(row.novelContext)novel=true;
 }
 }
 }
 }
 if(seen)chartPresence.hiddenSource++;if(novel)chartPresence.novel++;charts++;
 },summary(){return {charts,all,current,chartPresence,scope:'source-specific-command-context-not-actual-hidden-action',actualSelection:null};}};
}
