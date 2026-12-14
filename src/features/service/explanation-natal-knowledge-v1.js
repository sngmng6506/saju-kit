// Additive preview; no new judgment authority.
import {bindChartKnowledge} from '../education/chart-knowledge-binding-v1.js';
import {EXPLANATION_CONTRACT_VERSION} from './explanation-contract-v1.js';

const fields={actor:['actors','actorId'],candidate:['units','candidateId'],route:['routes','id'],objective:['objectives','id'],'special-family':['special','family']};
export function supplementExplanation(contract){
 if(contract?.version!==EXPLANATION_CONTRACT_VERSION||!Array.isArray(contract.references)||contract.status!==contract.packet?.status)throw new TypeError('Trusted V23 contract required');
 const bound=bindChartKnowledge(contract.packet);
 const index=new Map(), ids=new Set();
 for(const r of contract.references){
  if(typeof r.id!=='string'||ids.has(r.id))throw new TypeError('Invalid native reference identity');
  ids.add(r.id);
  const path=r.path;
  if(!Array.isArray(path)||path[0]!=='core')continue;
  for(const [kind,[field,key]] of Object.entries(fields)){
   if(path[1]!==field)continue;
   const special=field==='special';
   if(special?path.length!==2:path.length!==3||!Number.isInteger(path[2]))continue;
   const row=special?contract.packet.core[field]:contract.packet.core[field]?.[path[2]];
   if(typeof row?.[key]!=='string')continue;
   const identity=JSON.stringify([kind,row[key]]);
   if(index.has(identity))throw new TypeError('Ambiguous native occurrence');
   index.set(identity,r.id);
  }
 }
 const nodes=new Map(bound.nodes.map((n,i)=>[n.key,{id:'K'+(i+1),node:structuredClone(n)}]));
 const join=b=>{
  const evidenceId=index.get(JSON.stringify([b.evidenceKind,b.evidenceId]));
  if(!evidenceId)throw new TypeError('Missing native occurrence');
  return evidenceId;
 };
 const links=bound.bindings.map(b=>{
  const node=nodes.get(b.nodeKey);
  if(!node)throw new TypeError('Missing catalog node');
  return {knowledgeId:node.id,evidenceId:join(b),actualEffect:null};
 });
 const unmapped=bound.unmapped.map(b=>({evidenceId:join(b),kind:b.kind,id:b.id}));
 return {version:'knowledge-explanation-supplement-v1-preview',scope:'natal-editorial-context',selectionAuthority:false,semanticValidation:false,nodes:[...nodes.values()],links,unmapped,limitations:[...bound.limitations,'catalog-not-native-evidence','cite-native-E-references-only']};
}
export function pairedExplanationInputs(contract,question){
 if(typeof question!=='string'||!question.trim())throw new TypeError('Question required');
 const base={question,contract};
 return {A:structuredClone(base),B:structuredClone({...base,knowledge:supplementExplanation(contract)})};
}
