import {getSaju} from '../../core/calendar.js';
import {analyzeMonthCommand} from '../../core/month-command.js';
import {elementRelation} from '../../core/elements.js';
import {compareForceProfiles} from '../../core/relative-force.js';
import {analyzeHiddenActionAccess,HIDDEN_ACTION_ACCESS_VERSION} from './hidden-action-access-v1.js';
import {SajuError} from '../../core/error.js';
export const MONTH_HIDDEN_ACTION_VERSION='month-hidden-action-v1-preview';
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]),unique=xs=>[...new Set(xs)];
const supported=r=>r.type==='same'||r.type==='generate'&&r.direction==='left-to-right';
function basis(command,month){
 if(!command)return 'command-unavailable';
 if(command.stem===null)return 'element-only-source-notation';
 return month.some(h=>h.stem===command.stem)?'exact-literal-month-stem':'source-stem-not-in-literal-month';
}
function classify(h,c){
 if(!c)return 'command-unavailable';
 if(c.stem!==null&&c.stem===h.stem)return 'exact-command-stem';
 return h.element===c.element?'same-command-element':'different-command-element';
}
export function analyzeMonthHiddenAction(input){
 if(!input||input.policy!==MONTH_HIDDEN_ACTION_VERSION||input.target!==undefined)throw new SajuError('month-hidden-action-input','월령 지장간 사령 검토 정책과 시점을 확인해 주세요.');
 const access=analyzeHiddenActionAccess({...input,policy:HIDDEN_ACTION_ACCESS_VERSION});
 return projectMonthHiddenAction(input,access);
}
// Internal projection shares the request-owned hidden access result.
export function projectMonthHiddenAction(input,access){
 const command=access.status==='restricted'?null:analyzeMonthCommand({saju:getSaju(input.birth),birth:input.birth});
 const frames=access.frames.map(f=>({index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const cap=access.capacity.frames[f.index].scenarios[j];
 if(key(cap.activeLayers)!==key(s.activeLayers))throw Error('month hidden action scope mismatch');
 const month=s.hidden.filter(h=>h.monthAnchorPosition),hidden=new Map(s.hidden.map(h=>[h.nativeActorId,h]).filter(([id])=>id!==null));
 const profiles=new Map(cap.profiles.map(p=>[p.actorId,p]));
 if(month.filter(h=>h.role==='principal').length!==1||new Set(month.map(h=>h.stem)).size!==month.length)throw Error('month hidden identity mismatch');
 const variants=command.hypotheses.map(h=>{
 const c=h.command,slotBasis=basis(c,month),id=h.sourceId+':'+h.mode;
 const exactHiddenIds=c?.stem?month.filter(x=>x.stem===c.stem).map(x=>x.id):[];
 const sameElementHiddenIds=c?month.filter(x=>x.element===c.element).map(x=>x.id):[];
 if(c?.stem&&Boolean(exactHiddenIds.length)!==h.literalHiddenStemMatch)throw Error('command literal match mismatch');
 const members=month.map(m=>({hiddenId:m.id,nativeActorId:m.nativeActorId,role:m.role,stem:m.stem,match:classify(m,c),commandRelation:c?elementRelation(c.element,m.element):null,exactProjectionActorIds:m.exactProjectionActorIds,unclashedExactProjectionActorIds:m.unclashedExactProjectionActorIds,clashRefs:m.clashRefs,actualCommandEffect:null}));
 const actorAxes=c?cap.profiles.map(p=>{
 const relation=elementRelation(c.element,p.element);
 const axes=Object.fromEntries(Object.entries(p.axes).filter(([k])=>k!=='principalSupport'&&k!=='seasonSupport'));
 axes.commandSupport=supported(relation);
 return {actorId:p.actorId,axes,relation,exactCommandStem:c.stem!==null&&c.stem===p.stem,actualForce:null};
 }):[];
 const actorMap=new Map(actorAxes.map(a=>[a.actorId,a]));
 const candidates=cap.candidates.map(candidate=>{
 const ac=s.candidates.find(x=>x.candidateId===candidate.candidateId);
 if(!ac)throw Error('month hidden candidate mismatch');
 const hiddenWitnesses=new Map(ac.witnesses.map(w=>[wk(w),w]));
 const witnesses=candidate.witnesses.map(w=>{
 const hw=hiddenWitnesses.get(wk(w));
 const monthRoles=(hw?.roles??[]).flatMap(r=>{
 const m=hidden.get(r.actorId);if(!m||m.slot!=='month')return [];
 return [{role:r.role,hiddenId:m.id,stem:m.stem,hiddenRole:m.role,match:classify(m,c),projected:r.projected,actualEffect:null}];
 });
 const comparisons=w.edges.flatMap(e=>{
 const left=profiles.get(e.fromActorId),right=profiles.get(e.toActorId),la=actorMap.get(e.fromActorId),ra=actorMap.get(e.toActorId);
 if(!left||!right||!la||!ra||e.kind==='combine')return [];
 const relative=compareForceProfiles({...left,axes:la.axes},{...right,axes:ra.axes},{completeHour:s.completeScope});
 return [{edgeId:e.edgeId,fromActorId:e.fromActorId,toActorId:e.toActorId,baselineRelation:e.relative?.relation??null,commandRelation:relative.relation,leftOnly:relative.leftOnly,rightOnly:relative.rightOnly,unknown:relative.unknown,actualForceComparison:null}];
 });
 return {ruleId:w.ruleId,witnessId:w.witnessId,kind:w.kind,monthRoles,comparisons,actualEffect:null};
 });
 return {candidateId:candidate.candidateId,witnesses,actualOutcome:null};
 });
 return {id,sourceId:h.sourceId,mode:h.mode,status:h.status,command:c,slotBasis,exactHiddenIds,sameElementHiddenIds,members,actorAxes,candidates,commandResolved:false,actualOutcome:null};
 });
 const available=variants.filter(v=>v.command!==null);
 const agreement={availableCount:available.length,totalCount:variants.length,allHypothesesAvailable:variants.length>0&&available.length===variants.length,availableElements:unique(available.map(v=>v.command.element)),availableLiteralStems:unique(available.flatMap(v=>v.command.stem===null?[]:[v.command.stem])),allAvailableLiteralStemsAgree:available.length>0&&available.every(v=>v.command.stem!==null)&&unique(available.map(v=>v.command.stem)).length===1,commandResolved:false};
 // Native order is physical source order, not a strength weighting.
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,monthHidden:month,variants,agreement,actualOutcome:null};
 }),actualOutcome:null}));
 return {version:MONTH_HIDDEN_ACTION_VERSION,status:access.status,completeHour:access.completeHour,access,command,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['fixed-natal-month','native-source-hypotheses-not-certified-command','physical-hidden-role-not-weight','source-stem-not-in-table-not-invented','element-only-notation-not-stem','missing-command-not-negative','command-axis-sensitivity-not-force','no-new-role-substitution-or-selection']};
}
