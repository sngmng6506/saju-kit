import {elementRelation} from '../../core/elements.js';
import {stemCombination} from '../../core/relations.js';
const key=JSON.stringify,unique=xs=>[...new Set(xs)],order=['year','month','day','hour'];
const relates=(a,b,kind)=>{const r=elementRelation(a.element,b.element);return r.type===kind&&r.direction==='left-to-right';};
const peer=['비견','겁재'],output=['식신','상관'],wealth=['정재','편재'];
const observed=(x,complete)=>x?true:complete?false:null;
const family={ 'combine-killing-preserve-wealth':'wealth','control-officer-preserve-killing':'killing','clash-killing-preserve-officer':'officer' };
// Inputs represent physical occurrences and literal contacts of ONE scenario.
// Roots are not transferable capacities; no contact removes an occurrence.
export function projectSelectiveRoleConditions({actors,contacts,candidates,completeScope}){
 const visible=actors.filter(a=>a.layer==='visible'),hidden=actors.filter(a=>a.layer==='hidden');
 const bySlot=new Map(visible.map(a=>[a.slot,a]));
 if(bySlot.size!==visible.length||new Set(actors.map(a=>a.id)).size!==actors.length)throw Error('selective role occurrence identity');
 const pairs=contacts.filter(c=>c.type==='stem.combine').map(c=>{
 const [a,b]=c.slots.map(s=>bySlot.get(s));
 if(c.slots.length!==2||!a||!b||!stemCombination(a.stem,b.stem))throw Error('selective role combination mismatch');
 return {contact:c,a,b};
 });
 const clashes=contacts.filter(c=>c.type==='branch.clash');
 const describe=a=>({actorId:a.id,stem:a.stem,tenGod:a.tenGod,layer:a.layer,scope:a.scope,slot:a.slot,roots:a.roots,combinationContactIds:pairs.filter(p=>p.a.id===a.id||p.b.id===a.id).map(p=>p.contact.id),actualRole:null});
 const rows=[];
 const add=(motif,mechanism,roles,detail,conditions)=>{
 const values=Object.values(roles);if(new Set(values.map(a=>a.id)).size!==values.length)return;
 const restricted=roles.restricted,preserved=roles.preserved;
 const affectedSlots=mechanism==='branch-clash-exposure'?detail.clashSlots:[];
 const affected=r=>affectedSlots.includes(r.slot);
 const restrictionRoots=restricted.roots.filter(affected),preservedRoots=preserved.roots.filter(affected);
 const unaffected=preserved.roots.filter(r=>!affected(r)&&r.role!=='residual'&&!r.clashExposed);
 const sameContext=mechanism==='direct-stem-control'?detail.helperAlsoControlsPreserved:mechanism==='branch-clash-exposure'?preservedRoots.length>0:false;
 const extra=mechanism==='external-stem-combination'&&detail.helperControlsWealth;
 const candidateIds=candidates.filter(c=>c.family===family[motif]&&c.stems.includes(preserved.stem)).map(c=>c.id);
 rows.push({id:key([motif,Object.entries(roles).map(([k,a])=>[k,a.id]),detail.contactId]),motif,mechanism,roles:Object.fromEntries(Object.entries(roles).map(([k,a])=>[k,a.id])),participants:values.map(describe),candidateIds,detail,
 comparison:{restrictionContactObserved:true,preservedSameOperationContext:observed(sameContext,completeScope),preservedOtherDirectedPressure:observed(extra,completeScope),restrictedExposedRootIds:restrictionRoots.map(r=>r.id),preservedExposedRootIds:preservedRoots.map(r=>r.id),sharedExposedPhysicalRootIds:unique(restrictionRoots.map(r=>r.id).filter(id=>preservedRoots.some(r=>r.id===id))),preservedUnclashedSubstantialRootIds:unaffected.map(r=>r.id),state:!completeScope?'scope-incomplete':sameContext?'shared-operation-context-review':extra?'other-directed-pressure-review':'no-covered-preserved-operation-context',actualRelativeRestriction:null},
 conditions:conditions.map(id=>({id,state:'unresolved'})),actualRestriction:null,actualPreservation:null,actualSelection:null});
 };
 for(const p of pairs){
 const k=[p.a,p.b].find(a=>a.tenGod==='편관'&&!a.dayReference),h=[p.a,p.b].find(a=>peer.includes(a.tenGod)&&!a.dayReference);
 if(!k||!h||k.id===h.id)continue;
 for(const w of visible.filter(a=>wealth.includes(a.tenGod)&&!a.dayReference&&relates(a,k,'generate'))){
 const natal=k.scope==='natal'&&h.scope==='natal';
 const lo=natal?Math.min(order.indexOf(k.slot),order.indexOf(h.slot)):null,hi=natal?Math.max(order.indexOf(k.slot),order.indexOf(h.slot)):null;
 const interveningControls=natal?visible.filter(a=>a.scope==='natal'&&order.indexOf(a.slot)>lo&&order.indexOf(a.slot)<hi).flatMap(a=>[k,h].filter(b=>relates(a,b,'control')).map(b=>({from:a.id,to:b.id}))):[];
 add('combine-killing-preserve-wealth','external-stem-combination',{helper:h,restricted:k,preserved:w},{contactId:p.contact.id,natalSpan:natal?hi-lo:null,localityResolved:false,competingPairIds:pairs.filter(q=>q.contact.id!==p.contact.id&&[q.a.id,q.b.id].some(id=>id===k.id||id===h.id)).map(q=>q.contact.id),interveningControls,wealthFeedsKilling:true,helperControlsWealth:relates(h,w,'control')},['combination-operation-effective','killing-role-restricted','wealth-role-preserved','peer-wealth-pressure-reviewed']);
 }
 }
 for(const o of visible.filter(a=>a.tenGod==='정관'))for(const h of visible.filter(a=>output.includes(a.tenGod)&&relates(a,o,'control')))for(const k of hidden.filter(a=>a.slot==='month'&&a.scope==='natal'&&a.tenGod==='편관')){
 add('control-officer-preserve-killing','direct-stem-control',{helper:h,restricted:o,preserved:k},{contactId:key([h.id,o.id,'control']),helperAlsoControlsPreserved:relates(h,k,'control'),preservedClashExposed:k.roots.some(r=>r.clashExposed)},['officer-control-effective','killing-hidden-access','selective-control-justified','killing-role-preserved']);
 }
 for(const c of clashes.filter(c=>c.slots.includes('month')))for(const k of hidden.filter(a=>a.slot==='month'&&a.scope==='natal'&&a.tenGod==='편관'))for(const o of visible.filter(a=>a.tenGod==='정관')){
 add('clash-killing-preserve-officer','branch-clash-exposure',{restricted:k,preserved:o},{contactId:c.id,clashSlots:c.slots,sharedMonthRootContext:o.roots.some(r=>r.slot==='month')},['clash-effect-on-killing','officer-root-preservation','selective-removal-justified','officer-role-preserved']);
 }
 if(new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('selective role duplicate context');
 return rows;
}
