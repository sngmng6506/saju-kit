// Research-only union of two same-contract editorial supplements.
import {isDeepStrictEqual} from 'node:util';
import {supplementExplanation} from './v28-knowledge-adapter.mjs';
import {supplementTemporalKnowledge} from './temporal-knowledge-adapter.mjs';

export function supplementUnifiedKnowledge(contract){
 const natal=supplementExplanation(contract),temporal=supplementTemporalKnowledge(contract);
 const nodes=new Map(),links=[],unmapped=[];
 for(const [scope,source] of [['natal',natal],['temporal',temporal]]){
  const ids=new Map();
  for(const {id,node} of source.nodes){
   const prior=nodes.get(node.key);
   if(prior&&!isDeepStrictEqual(prior.node,node))throw new TypeError('Conflicting catalog node');
   if(!prior)nodes.set(node.key,{id:'UK'+(nodes.size+1),node:structuredClone(node)});
   ids.set(id,nodes.get(node.key).id);
  }
  for(const link of source.links){
   const knowledgeId=ids.get(link.knowledgeId);
   if(!knowledgeId)throw new TypeError('Missing catalog node');
   links.push({...structuredClone(link),scope,knowledgeId});
  }
  for(const row of source.unmapped)unmapped.push({...structuredClone(row),scope});
 }
 return {version:'unified-knowledge-supplement-v1-preview',status:contract.status,temporalStatus:temporal.status,selectionAuthority:false,semanticValidation:false,actualImpact:null,nodes:[...nodes.values()],links,unmapped,limitations:[...new Set([...natal.limitations,...temporal.limitations].filter(x=>x!=='natal-only')),'scope-specific-native-evidence','shared-catalog-not-shared-judgment']};
}
