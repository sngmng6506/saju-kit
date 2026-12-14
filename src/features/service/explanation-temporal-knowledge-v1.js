// Additive preview; no new judgment authority.
import {getKnowledgeGraph} from '../education/knowledge-graph-v1.js';
import {EXPLANATION_CONTRACT_VERSION} from './explanation-contract-v1.js';

export function supplementTemporalKnowledge(contract){
 if(contract?.version!==EXPLANATION_CONTRACT_VERSION||!Array.isArray(contract.references)||contract.status!==contract.packet?.status)throw new TypeError('Trusted V23 contract required');
 const base={version:'temporal-knowledge-supplement-v1-preview',selectionAuthority:false,semanticValidation:false,actualImpact:null,limitations:['catalog-not-native-evidence','cite-native-E-references-only','nested-path-not-independent-reference','no-effective-change-inference']};
 const empty=status=>({...base,status,nodes:[],links:[],unmapped:[]});
 const t=contract.packet.temporal?.knowledge;
 if(contract.status==='restricted'||t?.temporalStatus!=='diagnostic'||t.scope!=='conditional-temporal-knowledge')return empty('out-of-scope');
 const refs=contract.references.filter(r=>r.kind==='temporal'&&JSON.stringify(r.path)==='["temporal","knowledge"]');
 if(refs.length!==1||typeof refs[0].id!=='string'||contract.references.filter(r=>r.id===refs[0].id).length!==1)throw new TypeError('Missing or ambiguous temporal reference');
 const graph=new Map(getKnowledgeGraph().nodes.map(n=>[n.key,n])),nodes=new Map(),links=[],unmapped=[];
 const add=(kind,id,path,layers,context)=>{
  if(typeof id!=='string')throw new TypeError('Invalid temporal occurrence');
  const key=JSON.stringify([kind,id]),node=graph.get(key);
  const occurrence={evidenceId:refs[0].id,path,layers:[...layers],context,actualImpact:null};
  if(!node){unmapped.push({...occurrence,kind,id});return;}
  if(!nodes.has(key))nodes.set(key,{id:'TK'+(nodes.size+1),node:structuredClone(node)});
  links.push({...occurrence,knowledgeId:nodes.get(key).id});
 };
 for(const [i,l] of t.layers.entries()){
  const p=['temporal','knowledge','layers',i];
  for(const [j,a] of l.arrivals.entries())add('ten-god',a.tenGod,[...p,'arrivals',j],[l.layer],'arrival');
  for(const [j,r] of l.existingChanges.entries())add('mechanism',r.ruleId,[...p,'existingChanges',j],[l.layer],'existing');
  for(const [j,r] of l.newRoutes.entries())add('mechanism',r.ruleId,[...p,'newRoutes',j],r.requiredTransitLayers,'single');
 }
 for(const [j,r] of t.jointRoutes.entries())add('mechanism',r.ruleId,['temporal','knowledge','jointRoutes',j],r.requiredTransitLayers,'joint');
 return {...base,status:'diagnostic',nodes:[...nodes.values()],links,unmapped};
}
