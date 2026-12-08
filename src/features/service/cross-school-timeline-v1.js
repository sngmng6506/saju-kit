import {analyzeCrossSchoolReview,CROSS_SCHOOL_REVIEW_VERSION} from './cross-school-review-v1.js';
import {analyzeMangpaiTimeline,MANGPAI_TIMELINE_VERSION} from './mangpai-timeline-v1.js';
import {analyzeBodyUseTimeline,BODY_USE_TIMELINE_VERSION} from './body-use-timeline-v1.js';
import {analyzeFlowTransit,FLOW_TRANSIT_VERSION} from './flow-transit-v1.js';
import {analyzeVirtualTimeline,VIRTUAL_TIMELINE_VERSION} from './virtual-timeline-v1.js';
import {analyzeDynamicContacts,DYNAMIC_CONTACT_VERSION,DYNAMIC_CONTACT_CONVENTION} from './dynamic-contact-v1.js';
import {SajuError} from '../../core/error.js';

export const CROSS_SCHOOL_TIMELINE_VERSION='cross-school-timeline-v1-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)];
const bad=()=>new SajuError('cross-school-timeline-input','학파 간 시간축 정책과 분석 시점을 확인해 주세요.');
export function analyzeCrossSchoolTimeline(input){
 if(!input||input.policy!==CROSS_SCHOOL_TIMELINE_VERSION||!Array.isArray(input.targets)||!input.targets.length||input.targets.length>120||input.target!==undefined)throw bad();
 const {targets,transitLayers,gender,...natalInput}=input;
 const natal=analyzeCrossSchoolReview({...natalInput,policy:CROSS_SCHOOL_REVIEW_VERSION});
 const shared={birth:input.birth,birthBasis:input.birthBasis,targets,transitLayers,gender};
 const modules={
 dynamic:analyzeDynamicContacts({...shared,policy:DYNAMIC_CONTACT_VERSION,convention:DYNAMIC_CONTACT_CONVENTION}),
 mangpai:analyzeMangpaiTimeline({...shared,policy:MANGPAI_TIMELINE_VERSION,convention:input.mangpaiConvention,partition:input.partition}),
 bodyUse:analyzeBodyUseTimeline({...shared,policy:BODY_USE_TIMELINE_VERSION,convention:input.bodyUseConvention}),
 flow:analyzeFlowTransit({...shared,policy:FLOW_TRANSIT_VERSION,convention:input.flowConvention}),
 virtual:analyzeVirtualTimeline({...shared,policy:VIRTUAL_TIMELINE_VERSION,convention:input.virtualConvention})
 };
 const names=Object.keys(modules),identity=natal.action.identity;
 for(const m of Object.values(modules))if(m.frames.length!==targets.length||m.completeHour!==identity.completeHour||key(m.transitLayers)!==key(modules.dynamic.transitLayers))throw Error('cross-school timeline scope mismatch');
 const frames=modules.dynamic.frames.map((d,i)=>{
 const m=modules.mangpai.frames[i],b=modules.bodyUse.frames[i],f=modules.flow.frames[i],v=modules.virtual.frames[i],all={dynamic:d,mangpai:m,bodyUse:b,flow:f,virtual:v};
 for(const q of Object.values(all))if(key(q.target)!==key(d.target))throw Error('cross-school timeline target mismatch');
 const observed=d.layers.filter(l=>l.pillar),available=observed.map(l=>l.id);
 const pillarText=p=>p?p.stem+p.branch:null;
 for(const l of d.layers){
 const vp=v.layers.find(x=>x.id===l.id);
 if(pillarText(vp?.pillar)!==pillarText(l.pillar))throw Error('cross-school virtual pillar mismatch');
 for(const q of [m,b]){
 const p=l.id==='daeun'?q.daeun.band:q.calendar[l.id]?.pillar;
 if(q.availableLayers.includes(l.id)&&pillarText(p)!==pillarText(l.pillar))throw Error('cross-school transit pillar mismatch');
 }
 }
 for(const q of [m,b,f])if(key([...q.availableLayers].sort())!==key([...available].sort()))throw Error('cross-school available layer mismatch');
 const moduleStatuses=Object.fromEntries(names.map(n=>[n,all[n].status]));
 const status=natal.status==='restricted'?'restricted':d.status==='unavailable'?'unavailable':Object.values(moduleStatuses).some(s=>s!=='diagnostic')?'partial':'diagnostic';
 const base={index:i,target:d.target,status,moduleStatuses,layers:d.layers,missingLayers:d.missingLayers,edges:[],contacts:[],rows:[],actualImpact:null};
 if(status==='restricted'||status==='unavailable')return base;
 const nodes=new Map(identity.graphNodes.map(n=>[n.id,{id:n.id,actorIds:n.actorIds,scope:'natal'}]));
 const signature=n=>key([n.id,n.element,n.layer,n.transitLayer,[...n.actorIds].sort()]);
 for(const q of [m,b,f])for(const n of q.transitNodes){
 if(!available.includes(n.transitLayer))throw Error('unavailable transit node');
 if(nodes.has(n.id)&&signature(nodes.get(n.id))!==signature(n))throw Error('cross-school transit node mismatch');
 nodes.set(n.id,n);
 }
 const edgeMap=new Map(),contactMap=new Map(),rows=[];
 const layersFor=ls=>unique(ls).sort().map(layer=>{const p=observed.find(l=>l.id===layer)?.pillar;if(!p)throw Error('unavailable evidence layer');return {layer,pillarText:pillarText(p)};});
 for(const [module,es] of [['mangpai',m.newEdges],['bodyUse',b.newEdges],['flow',f.edges]])for(const e of es){
 if(!nodes.has(e.from)||!nodes.has(e.to))throw Error('cross-school graph endpoint mismatch');
 const required=layersFor(e.requiredTransitLayers),id=key([e.from,e.to,e.type,required]);
 if(!edgeMap.has(id))edgeMap.set(id,{id,from:e.from,to:e.to,kind:e.type,required,refs:[],independentEvidence:false,actualEffect:null});
 edgeMap.get(id).refs.push({module,sourceId:e.id});
 }
 for(const [module,cs] of [['mangpai',m.contacts],['dynamic',d.contacts]])for(const c of cs){
 const kind=c.kind??c.type,required=layersFor(c.requiredTransitLayers),slots=[...c.slots].sort(),id=key([kind,slots,required]);
 if(!contactMap.has(id))contactMap.set(id,{id,kind,slots,required,refs:[],independentEvidence:false,actualEffect:null});
 contactMap.get(id).refs.push({module,sourceId:c.id});
 }
 const add=(module,kind,x,ls)=>{const required=layersFor(ls);rows.push({id:key([module,kind,x.id,required]),module,kind,sourceId:x.id,required,independentEvidence:false,actualImpact:null});};
 for(const x of m.workCandidates)add('mangpai','work',x,x.requiredTransitLayers);
 for(const x of m.contactTriggers)add('mangpai','contact-trigger',x,x.requiredTransitLayers);
 for(const x of b.newPaths)add('bodyUse','remedy',x,x.requiredTransitLayers);
 for(const x of f.newPaths)add('flow','generation-path',x,x.requiredTransitLayers);
 for(const x of f.remedies)add('flow','remedy',x,x.requiredTransitLayers);
 for(const x of v.contacts)if(x.kind!=='unavailable')add('virtual','target-contact',x,[x.layer]);
 for(const x of d.links)add('dynamic','natal-contact',x,x.requiredTransitLayers);
 return {...base,nodes:[...nodes.values()],edges:[...edgeMap.values()],contacts:[...contactMap.values()],rows};
 });
 const transitions=frames.slice(1).map((b,i)=>{
 const a=frames[i],status=['restricted','unavailable'].includes(a.status)||['restricted','unavailable'].includes(b.status)?'unavailable':a.status==='partial'||b.status==='partial'?'partial':'diagnostic';
 const diff=(field)=>{const x=new Set(a[field].map(r=>r.id)),y=new Set(b[field].map(r=>r.id));return {field,removedIds:[...x].filter(id=>!y.has(id)),addedIds:[...y].filter(id=>!x.has(id))};};
 return {fromIndex:i,toIndex:i+1,status,changes:status==='unavailable'?[]:['edges','contacts','rows'].map(diff),actualImpact:null};
 });
 return {version:CROSS_SCHOOL_TIMELINE_VERSION,status:natal.status==='restricted'?'restricted':frames.some(f=>f.status!=='diagnostic')?'partial':'diagnostic',completeHour:identity.completeHour,natal,modules,transitLayers:modules.dynamic.transitLayers,frames,transitions,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['frame-local-graph-not-literal-transit-force','shared-pillar-and-edge-not-independent-evidence','unavailable-layer-not-negative-evidence','partial-transition-observed-subset-only','sampled-not-continuous','native-module-judgments-preserved','no-event-prediction']};
}
