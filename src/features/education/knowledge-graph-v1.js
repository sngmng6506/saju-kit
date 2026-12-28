// Catalog navigation, not a causal or natal judgment graph.
import {getTenGodMechanismNavigation} from './ten-god-navigation-v1.js';
import {getPatternKnowledgeNavigation} from './pattern-navigation-v1.js';
import {listFunctionalObjectiveNavigation} from './objective-navigation-v1.js';
import {getUsefulMethodNavigation} from './useful-method-navigation-v1.js';
import {listPatternFamilies} from '../interpretation/pattern-knowledge-v1.js';
import {listMechanismRules} from '../interpretation/mechanism-knowledge-v1.js';
export const KNOWLEDGE_GRAPH_VERSION='knowledge-graph-v1-preview';
const gods=['비견','겁재','식신','상관','정재','편재','정관','편관','정인','편인'];
const key=(kind,...parts)=>JSON.stringify([kind,...parts]);
export function getKnowledgeGraph(){
 const nodes=new Map(),edges=new Map();
 const node=(kind,id,label,data,family)=>{const k=kind==='motif'?key(kind,family,id):key(kind,id);nodes.set(k,{key:k,kind,id,label,...(kind==='motif'?{family}:{}),data});return k;};
 const edge=(from,to,relation,context=null)=>edges.set(JSON.stringify([from,to,relation,context]),{from,to,relation,context,entailmentConfirmed:false});
 for(const rule of listMechanismRules())node('mechanism',rule.ruleId,rule.label,rule);
 for(const god of gods){
  const g=getTenGodMechanismNavigation(god),from=node('ten-god',god,god,g.knowledge);
  for(const m of g.mechanisms)edge(from,key('mechanism',m.ruleId),'related-mechanism',{matchedScopes:m.matchedScopes});
 }
 for(const family of listPatternFamilies()){
  const p=getPatternKnowledgeNavigation(family.family),from=node('pattern',family.family,family.label,p.knowledge);
  for(const a of p.anchorTenGods)edge(from,key('ten-god',a.tenGod),'anchor-classification');
  for(const motif of p.motifs){
   const mk=node('motif',motif.id,motif.id,motif,family.family);
   edge(from,mk,'review-motif',{kind:motif.kind});
   motif.clauses.forEach((c,index)=>{for(const god of c.gods??[])edge(mk,key('ten-god',god),'clause-reference',{kind:c.kind,index});});
  }
  for(const link of p.motifMechanismLinks)for(const m of link.mechanisms)edge(key('motif',family.family,link.motifId),key('mechanism',m.ruleId),'editorial-mechanism');
 }
 for(const o of listFunctionalObjectiveNavigation()){
  const from=node('objective',o.description.objectiveId,o.description.label,o.description);
  for(const scope of o.tenGodScopes)for(const god of scope)edge(from,key('ten-god',god),'related-ten-god',{tenGods:scope});
  for(const m of o.relatedMotifs)edge(from,key('motif',m.family,m.motifId),'editorial-motif');
  for(const m of o.mechanisms)edge(from,key('mechanism',m.ruleId),'editorial-mechanism');
 }
 const useful=getUsefulMethodNavigation();
 for(const m of useful.reviewMethods)node('review-method',m.id,m.label,m);
 for(const m of useful.usefulRoleMethods)node('useful-role-method',m.id,m.id,m);
 for(const m of useful.usefulRoleReasons)node('useful-role-reason',m.id,m.id,m);
 return {version:KNOWLEDGE_GRAPH_VERSION,nodes:[...nodes.values()],edges:[...edges.values()],scope:'editorial-navigation',selectionAuthority:false,empiricallyValidated:false,limitations:['graph-not-causal-model','clause-reference-not-observed-presence','group-link-not-specific-eligibility','isolated-node-not-absence-of-knowledge','no-new-selection','source-text-not-independently-reverified']};
}
export function getKnowledgeNeighbors(query){
 if(!query||typeof query!=='object')return null;
 const {kind,id,family}=query;
 if(typeof kind!=='string'||typeof id!=='string'||(kind==='motif'&&typeof family!=='string'))return null;
 const graph=getKnowledgeGraph(),k=kind==='motif'?key(kind,family,id):key(kind,id);
 const node=graph.nodes.find(n=>n.key===k);
 if(!node)return null;
 const edges=graph.edges.filter(e=>e.from===k||e.to===k);
 const keys=new Set(edges.map(e=>e.from===k?e.to:e.from));
 return {version:graph.version,node,neighbors:graph.nodes.filter(n=>keys.has(n.key)),edges,scope:graph.scope,selectionAuthority:false,empiricallyValidated:false,limitations:graph.limitations};
}
