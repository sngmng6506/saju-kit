import {createDependencyGraph,sharedDependencyUses} from '../../src/features/pattern/outcome-dependency-graph.js';
import {elementRelation} from '../../src/core/elements.js';

const key=(...xs)=>JSON.stringify(xs);
const valid=x=>typeof x==='string'&&x.trim().length>0;
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&valid(x[k]))&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
const sameIds=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(id=>b.includes(id));
const order=(a,b)=>a<b?-1:a>b?1:0;

// Reuse the native typed reference graph; only project visible action
// adjacency and route-to-action incidence. No link is a causal rule.
export function reviewCompoundActionContext({native,shared,unified}={}){
 const base={version:'compound-action-context-v1',decisionAuthority:false,actualEffect:null,allocation:null,jointOperationState:'unresolved',coverageComplete:false};
 const bad=reason=>({...base,status:'invalid-evidence',reason,nodes:[],links:[]});
 const complete=shared?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||shared.status!==expected||shared.decisionAuthority!==false||native?.status!==expected||native.completeHour!==complete||native.selectionAuthority!==false||native.effective!==null||unified?.status!==expected||unified.completeHour!==complete||unified.decisionAuthority!==false||unified.actualSupply!==null||unified.actualControl!==null||unified.actualRelief!==null||unified.allocation!==null||unified.dependencies?.status!==expected||unified.dependencies.completeHour!==complete||unified.dependencies.sourceId!==unified.sourceId||!valid(unified.sourceId)||unified.dependencies.decisionAuthority!==false||unified.dependencies.actualRelief!==null||unified.dependencies.allocation!==null||unified.dependencies.coverageComplete!==false)return bad('scope');
 const actors=index(shared.occurrences,'occurrenceId'),edges=index(shared.actions,'edgeId'),nodes=index(native.nodes,'id'),links=index(native.links,'id'),gs=index(unified.generation?.actions,'edgeId'),cs=index(unified.controls?.actions,'edgeId'),routes=index(unified.dependencies.routes,'pathId');
 if(!actors||!edges||!nodes||!links||!gs||!cs||!routes)return bad('inventory');
 if([...nodes.values()].some(n=>!valid(n.kind)||!valid(n.ref)||n.id!==key(n.kind,n.ref))||[...links.values()].some(l=>!nodes.has(l.from)||!nodes.has(l.to)||!valid(l.kind)||l.role!==null&&!valid(l.role)||l.id!==key(l.from,l.to,l.kind,l.role)))return bad('native-graph-identity');
 const visible=[...edges.values()].filter(e=>actors.get(e.from)?.layer==='visible'&&actors.get(e.to)?.layer==='visible');
 const actionNodes=[...nodes.values()].filter(n=>n.kind==='action');
 if(!sameIds(visible.map(e=>e.edgeId),actionNodes.map(n=>n.ref))||!sameIds(visible.map(e=>e.edgeId),[...gs.keys(),...cs.keys()]))return bad('action-coverage');
 const {node,link,finish}=createDependencyGraph();
 const edgeMap=new Map(visible.map(e=>[e.edgeId,e]));
 const action=id=>node('action',id),route=id=>node('route',id);
 const has=(from,to,kind,role=null)=>links.has(key(from,to,kind,role));
 for(const e of visible){
  const a=actors.get(e.from),b=actors.get(e.to),g=gs.get(e.edgeId),c=cs.get(e.edgeId),relation=elementRelation(a.element,b.element);
  if(e.edgeId!==e.from+'>'+e.to||e.effective!==null||relation.direction!=='left-to-right'||relation.type!==e.kind||(e.kind==='generate')!==!!g||(e.kind==='control')!==!!c||(g??c).decisionAuthority!==false||(g&&(g.actualSupply!==null||g.actualReception!==null||g.actualBenefit!==null||g.allocation!==null))||(c&&(c.actualControl!==null||c.actualRelief!==null||c.actualResidualInjury!==null)))return bad('edge-binding');
  const n=key('action',e.edgeId);
  if(!has(n,key('occurrence',e.from),'participant','source')||!has(n,key('occurrence',e.to),'participant','target'))return bad('native-participant');
  action(e.edgeId);
 }
 const chains=[];
 for(const a of visible)for(const b of visible){
  if(a.edgeId===b.edgeId||a.to!==b.from)continue;
  const kind=a.kind+'-then-'+b.kind;
  chains.push({from:a.edgeId,to:b.edgeId,via:a.to,kind,semantics:'shared-endpoint-not-causal-prerequisite',actualEffect:null});
  link(action(a.edgeId),action(b.edgeId),'endpoint-continuation',kind);
 }
 const routeBindings=[];
 for(const r of routes.values()){
  const threat=edgeMap.get(r.edgeId);
  if(threat?.kind!=='control'||r.actualRelief!==null||!['mediation','protection'].includes(r.kind)||!Array.isArray(r.requiredLegIds)||r.requiredLegIds.length!==(r.kind==='mediation'?2:1)||new Set(r.requiredLegIds).size!==r.requiredLegIds.length)return bad('route-scope');
  const n=key('route',r.pathId),pressureLinks=[...links.values()].filter(l=>l.from===key('action',r.edgeId)&&l.kind==='control-pressure');
  if(!nodes.has(n)||pressureLinks.length!==1||!has(n,pressureLinks[0].to,'route-target-pressure'))return bad('native-route-target');
  const nativeLegs=[...links.values()].filter(l=>l.from===n&&l.kind==='required-leg').map(l=>nodes.get(l.to)).filter(x=>x.kind==='action').map(x=>x.ref);
  if(!sameIds(nativeLegs,r.requiredLegIds)||r.requiredLegIds.some(id=>edgeMap.get(id)?.kind!==(r.kind==='mediation'?'generate':'control')))return bad('native-route-legs');
  for(const id of r.requiredLegIds)link(route(r.pathId),action(id),'required-leg');
  link(route(r.pathId),action(r.edgeId),'addresses-threat');
  routeBindings.push({pathId:r.pathId,threatEdgeId:r.edgeId,requiredLegIds:[...r.requiredLegIds],kind:r.kind,actualRelief:null});
 }
 const nativeVisibleRoutes=[...nodes.values()].filter(n=>n.kind==='route'&&[...links.values()].some(l=>l.from===n.id&&l.kind==='required-leg'));
 if(!sameIds(nativeVisibleRoutes.map(n=>n.ref),[...routes.keys()]))return bad('native-route-coverage');
 const graph=finish();
 return {...base,status:expected,completeHour:complete,sourceId:unified.sourceId,...graph,
  chains:chains.sort((a,b)=>order(key(a.from,a.to),key(b.from,b.to))),routeBindings:routeBindings.sort((a,b)=>order(a.pathId,b.pathId)),
  sharedRouteLegs:sharedDependencyUses(graph,{consumerKind:'route',resourceKind:'action',linkKinds:['required-leg']}),
  nativeGraphRef:{owner:native.version,nodeCount:nodes.size,linkCount:links.size},
  limitations:['native-reference-graph-reused','endpoint-continuation-not-actual-operation','relief-target-not-positive-dependency','visible-action-projection-only','no-causal-propagation','no-capacity-allocation']};
}
