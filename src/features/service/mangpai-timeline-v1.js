import {getSaju,instantKey} from '../../core/calendar.js';
import {getTemporalPillars} from '../../core/temporal-calendar.js';
import {branchElement,elementRelation} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from '../reference/reference-network-v1.js';
import {projectReferenceTransitNetwork} from '../reference/reference-transit-network-v1.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';
import {projectMangpaiControl,MANGPAI_CONTROL_VERSION,inspectMangpaiEarth} from './mangpai-control-v1.js';
import {MANGPAI_CONVENTION} from './mangpai-foundation-v1.js';

export const MANGPAI_TIMELINE_VERSION='mangpai-timeline-v1-preview';
const source='https://www.scribd.com/document/805625096/';
const sourceSummary='https://nayona.cn/2123565.html';
const layers=['daeun','seun','wolun','ilun'],positions=['year','month','day','hour'];
const key=JSON.stringify;
const stamp=t=>instantKey(t.y,t.m,t.d,t.hh,t.mm);
const bad=()=>new SajuError('mangpai-timeline-input','맹파 시간축 정책, 빈주 배속과 분석 시점을 확인해 주세요.');
const branchKinds=['branch.sixHarmony','branch.clash','branch.harm','branch.punishmentCandidate','branch.mutualPunishment'];
const pillarFor=(f,l)=>l==='daeun'?f.daeun.band:f.calendar[l]?.pillar;
const pillarText=(f,l)=>{const p=pillarFor(f,l);return p?p.stem+p.branch:null;};
const roleOptions=(a,groups)=>groups.body.includes(a.canonicalTenGod)?['body']:groups.use.includes(a.canonicalTenGod)?['use']:['body','use'];
function frame(r,natal,selected,pillars){
 const base={target:r.calendar.target,calendar:r.calendar,daeun:r.daeun,status:r.status,availableLayers:[],missingLayers:[...selected],arrivals:[],transitNodes:[],newEdges:[],pairs:[],contacts:[],earthRelations:[],repetitions:[],luLinks:[],workCandidates:[],actorChanges:[],contactTriggers:[],storageClues:[],selfGateClues:[],alignmentClues:[],actualImpact:null};
 if(!r.network)return base;
 const g=r.network,f=natal.grounding.work.foundation,policy=natal.grounding.policy;
 const arrivals=r.arrivals.filter(a=>selected.includes(a.transitLayer)),availableLayers=selected.filter(l=>arrivals.some(a=>a.transitLayer===l)),missingLayers=selected.filter(l=>!availableLayers.includes(l));
 const transitNodes=g.transitNodes.filter(n=>selected.includes(n.transitLayer)),newEdges=g.newEdges.filter(e=>e.requiredTransitLayers.every(l=>selected.includes(l)));
 const pairs=r.pairs.filter(p=>[p.left,p.right].every(l=>positions.includes(l)||availableLayers.includes(l)));
 const known=positions.filter(p=>pillars[p]);
 const slots=[...known,...availableLayers];
 const slotPillar=id=>positions.includes(id)?pillars[id]:pillarFor(base,id);
 const slotLayers=ids=>selected.filter(l=>ids.includes(l));
 const actorId=id=>positions.includes(id)?'visible:'+id:'transit:'+id+':visible';
 const actorBy=new Map([...f.actors.map(a=>[a.id,{...a,scope:'natal'}]),...arrivals.map(a=>[a.id,{...a,scope:'transit',roleOptions:roleOptions(a,f.policy.roleGroups)}])]);
 const nodes=[...g.natal.nodes,...transitNodes],byNode=new Map(nodes.map(n=>[n.id,n])),byActor=new Map(nodes.flatMap(n=>n.actorIds.map(id=>[id,n.id])));
 // Native pair evidence. Temporal slots are external to the natal host/guest
 // partition. Never reinterpret them as extra natal pillars.
 const contacts=pairs.flatMap(p=>[
  ...(p.stemCombination?[{kind:'stem.combine',native:p.stemCombination}]:[]),
  ...p.branchSignals.filter(s=>branchKinds.includes(s.type)).map(s=>({kind:s.type,native:s}))
 ].map(c=>({...c,id:key([p.id,c.kind]),pairId:p.id,slots:[p.left,p.right],requiredTransitLayers:slotLayers([p.left,p.right]),actualControl:null})));
 const earthRelations=slots.flatMap(a=>slots.filter(b=>a!==b&&slotLayers([a,b]).length).flatMap(b=>{
  const pa=slotPillar(a),pb=slotPillar(b),rule=inspectMangpaiEarth(pa.branch,pb.branch);
  return rule?[{id:key([a,b,rule]),from:a,to:b,rule,nativeRelation:elementRelation(branchElement(pa.branch),branchElement(pb.branch)),requiredTransitLayers:slotLayers([a,b]),actualEffect:null}]:[];
 }));
 const repetitions=known.flatMap(n=>availableLayers.flatMap(l=>['stem','branch'].filter(k=>pillars[n][k]===slotPillar(l)[k]).map(k=>({id:key([n,l,k]),natalPosition:n,transitLayer:l,component:k,value:pillars[n][k],actualTrigger:null}))));
 const luLinks=slots.flatMap(s=>slots.filter(b=>slotLayers([s,b]).length).flatMap(b=>{
  const stem=slotPillar(s).stem,branch=slotPillar(b).branch,kind=policy.lu[stem]===branch?'full-lu':policy.halfLu[stem]===branch?'half-lu':null;
  return kind?[{id:key([s,b,kind]),stemSlot:s,branchSlot:b,stemActorId:actorId(s),stem,branch,kind,requiredTransitLayers:slotLayers([s,b]),actualRepresentation:null}]:[];
 }));
 // New graph-node body->use candidates. Native hidden actors may share
 // a graph node; each actor tuple is an alternative, not independent work.
 const workCandidates=newEdges.flatMap(e=>byNode.get(e.from).actorIds.flatMap(a=>byNode.get(e.to).actorIds.flatMap(b=>{
  if(!actorBy.get(a).roleOptions.includes('body')||!actorBy.get(b).roleOptions.includes('use'))return [];
  return [{id:key([e.id,a,b]),edgeId:e.id,kind:e.type==='control'?'control':'generate',bodyActorId:a,useActorId:b,requiredTransitLayers:e.requiredTransitLayers,actualWork:null}];
 })));
 const actorChanges=f.actors.map(a=>{
  const nodeId=byActor.get(a.id),inc=newEdges.filter(e=>e.to===nodeId),out=newEdges.filter(e=>e.from===nodeId);
  return {actorId:a.id,nodeId,supportEdgeIds:inc.filter(e=>e.type==='generate').map(e=>e.id),pressureEdgeIds:inc.filter(e=>e.type==='control').map(e=>e.id),outputEdgeIds:out.filter(e=>e.type==='generate').map(e=>e.id),controlEdgeIds:out.filter(e=>e.type==='control').map(e=>e.id),actualChange:null};
 });
 // Source-described opposite contact on a shared natal branch endpoint.
 // Does not assert cancellation of the original contact or effective work.
 const contactTriggers=f.contacts.filter(c=>['branch.sixHarmony','branch.clash'].includes(c.kind)).flatMap(n=>contacts.filter(c=>c.kind===(n.kind==='branch.sixHarmony'?'branch.clash':'branch.sixHarmony')).flatMap(c=>{
  const shared=n.participants.map(p=>p.position).filter(p=>c.slots.includes(p));
  return shared.length?[{id:key([n.id,c.id]),natalContactId:n.id,transitContactId:c.id,sharedPositions:shared,kind:n.kind==='branch.sixHarmony'?'clash-on-natal-combination':'combination-on-natal-clash',requiredTransitLayers:c.requiredTransitLayers,actualTrigger:null}]:[];
 }));
 // Literal longlife/cardinal/earth storage inventory only. Retain all
 // original grounding exceptions rather than asserting a new entry.
 const storageClues=slots.filter(s=>Object.values(policy.tomb).includes(slotPillar(s).branch)).flatMap(s=>slots.filter(o=>s!==o&&slotLayers([s,o]).length).flatMap(o=>{
  const target=slotPillar(s).branch,other=slotPillar(o).branch;
  const kind=policy.longlife[other]===target?'longlife-entry-clue':policy.cardinal[other]===target?'cardinal-entry-or-harmony-review':target==='진'&&['축','미'].includes(other)?'earth-entry-exceptions-review':null;
  const openingContactIds=contacts.filter(c=>c.slots.includes(s)&&c.slots.includes(o)&&['branch.clash','branch.punishmentCandidate','branch.mutualPunishment'].includes(c.kind)).map(c=>c.id);
  return kind||openingContactIds.length?[{id:key([s,o]),storageSlot:s,otherSlot:o,kind,openingContactIds,requiredTransitLayers:slotLayers([s,o]),actualEntry:null,actualOpening:null}]:[];
 }));
 const selfGateClues=natal.selfCombinations.filter(c=>c.requiredBranch).flatMap(c=>availableLayers.filter(l=>slotPillar(l).branch===c.requiredBranch).map(l=>({id:key([c.id,l]),natalSelfId:c.id,transitLayer:l,requiredBranch:c.requiredBranch,actualActivation:null})));
 // Exact shared-target alignment pattern, expanded only when at least one
 // of the three links has arriving participation. Keep natal IDs separately.
 const intentions=[...natal.alignment.intentions.map(i=>({id:i.contactId,partner:i.partnerActorId,slot:i.partnerActorId.split(':')[1],requiredTransitLayers:[]})),...contacts.filter(c=>c.kind==='stem.combine'&&c.slots.includes('day')).map(c=>{const slot=c.slots.find(s=>s!=='day');return {id:c.id,partner:actorId(slot),slot,requiredTransitLayers:c.requiredTransitLayers};})];
 const fullLu=[...natal.grounding.luLinks.filter(l=>l.kind==='full-lu').map(l=>({id:l.id,stemActorId:l.actorId,branchSlot:l.branchPosition,requiredTransitLayers:[]})),...luLinks.filter(l=>l.kind==='full-lu')];
 const disruptions=[...natal.branchControls.filter(c=>['clash','pierce','punishment'].includes(c.kind)).map(c=>({id:c.contactId,slots:c.positions,requiredTransitLayers:[]})),...contacts.filter(c=>c.kind!=='branch.sixHarmony'&&c.kind!=='stem.combine')];
 const alignmentClues=intentions.flatMap(i=>fullLu.filter(l=>l.stemActorId===i.partner&&l.branchSlot!=='day').flatMap(l=>disruptions.filter(c=>c.slots.includes('day')&&c.slots.includes(l.branchSlot)).flatMap(c=>{
  const requiredTransitLayers=selected.filter(s=>[...i.requiredTransitLayers,...l.requiredTransitLayers,...c.requiredTransitLayers].includes(s));
  return requiredTransitLayers.length?[{id:key([i.id,l.id,c.id]),intentContactId:i.id,partnerActorId:i.partner,luLinkId:l.id,opposedContactId:c.id,requiredTransitLayers,actualConflict:null}]:[];
 })));
 return {...base,status:r.status==='partial'||missingLayers.length?'partial':'diagnostic',availableLayers,missingLayers,arrivals,transitNodes,newEdges,pairs,contacts,earthRelations,repetitions,luLinks,workCandidates,actorChanges,contactTriggers,storageClues,selfGateClues,alignmentClues};
}
const fields=['contacts','earthRelations','repetitions','luLinks','workCandidates','contactTriggers','storageClues','selfGateClues','alignmentClues'];
function transition(a,b,selected){
 const status=a.status==='unavailable'||b.status==='unavailable'?'unavailable':a.status==='partial'||b.status==='partial'?'partial':'diagnostic';
 const base={from:a.target,to:b.target,status,layerChanges:[],changes:[],actualImpact:null};if(status==='unavailable')return base;
 const signatures=(f,field)=>new Map(f[field].map(row=>{
  const ls=row.requiredTransitLayers??[row.transitLayer];
  return [key([row.id,ls.map(l=>[l,pillarText(f,l)])]),row.id];
 }));
 const changes=fields.flatMap(field=>{
  const x=signatures(a,field),y=signatures(b,field),diff=(l,r)=>[...l].filter(([k])=>!r.has(k)).map(([,id])=>id);
  const removedIds=diff(x,y),addedIds=diff(y,x);
  return removedIds.length||addedIds.length?[{field,removedIds,addedIds}]:[];
 });
 return {...base,layerChanges:selected.map(layer=>({layer,before:pillarText(a,layer),after:pillarText(b,layer)})).filter(x=>x.before!==x.after),changes};
}
export function analyzeMangpaiTimeline(input){
 if(!input||input.policy!==MANGPAI_TIMELINE_VERSION||input.convention!==MANGPAI_CONVENTION||!['day-only','day-hour'].includes(input.partition)||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||!Array.isArray(input.targets)||!input.targets.length||input.targets.length>120||input.target!==undefined||input.gender!=null&&!['남','여'].includes(input.gender))throw bad();
 const selected=input.transitLayers??['daeun','seun'];
 if(!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(l=>!layers.includes(l)))throw bad();
 const targets=input.targets.map(t=>getTemporalPillars(t).target);
 if(targets.some((t,i)=>i&&stamp(t)<=stamp(targets[i-1])))throw new SajuError('mangpai-timeline-order','분석 시점은 중복 없이 시간순으로 지정해 주세요.');
 const chart=getSaju(input.birth),restricted=input.birthBasis==='provisional-chart';
 const c=analyzeComprehensiveChart({birth:input.birth,birthBasis:input.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 const natal=projectMangpaiControl(c,{policy:MANGPAI_CONTROL_VERSION,convention:input.convention,partition:input.partition});
 const graph=restricted?null:analyzeReferenceNetwork({saju:chart,policy:REFERENCE_NETWORK_VERSION}).network;
 const frames=targets.map(target=>frame(projectReferenceTransitNetwork(chart,{birth:input.birth,birthBasis:input.birthBasis,gender:input.gender,target},graph),natal,selected,chart.pillars));
 return {version:MANGPAI_TIMELINE_VERSION,convention:input.convention,partition:input.partition,status:restricted?'restricted':frames.some(f=>f.status!=='diagnostic')?'partial':'diagnostic',completeHour:natal.completeHour,transitLayers:[...selected],natal,natalGraph:graph,frames,transitions:frames.slice(1).map((f,i)=>transition(frames[i],f,selected)),sourcePolicy:{source,sourceSummary,scope:'secondary-transcription-trigger-clues',sourceEditionVerified:false},selectionAuthority:false,empiricallyValidated:false,actualImpact:null,
 limitations:['source-year-great-luck-short-cycle-extension','natal-work-preserved-not-effective-persistence','transit-external-not-repartitioned-host','graph-node-work-not-native-effective-work','local-role-alternatives-not-global-selection','shared-slot-not-independent-supply','same-target-contact-not-cancellation','storage-exceptions-unresolved','no-actual-opening-or-activation','frame-local-ids-with-pillar-context','native-approximate-daeun-bands','sampled-not-continuous','no-event-prediction']};
}
