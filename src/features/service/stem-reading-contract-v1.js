import {SajuError} from '../../core/error.js';
import {EXPLANATION_CONTRACT_VERSION} from './explanation-contract-v1.js';
import {STEM_READING_EVIDENCE_VERSION} from './stem-reading-evidence-v1.js';

// Distinct reading contract: intentionally no legacy core, domain or
// all-layer knowledge supplement. The original judgment contract is untouched.
export function createStemReadingContract(evidence,language){
 if(evidence?.version!==STEM_READING_EVIDENCE_VERSION||!['ko','ja','en'].includes(language))throw new SajuError('stem-reading-contract-input','천간 해설 계약을 확인해 주세요.');
 const packet={profile:'tiered-stem-reading',status:evidence.status,topics:['stem-reading'],limitations:[...evidence.limitations,'symbolic-palace-context-not-person-or-event','root-observation-not-effective-force','not-a-complete-pattern-or-useful-element-judgment'],readingEvidence:structuredClone(evidence)};
 const references=[];
 const add=(kind,path,value)=>{if(value!==null&&value!==undefined)references.push({id:'E'+(references.length+1),kind,path});};
 add('limitation',['status'],packet.status);add('limitation',['limitations'],packet.limitations);
 if(packet.status!=='restricted'){
  const scopes=[{prefix:['readingEvidence'],data:packet.readingEvidence},...packet.readingEvidence.frames.map((data,i)=>({prefix:['readingEvidence','frames',i],data}))];
  for(const {prefix,data} of scopes){
   const temporal=prefix.length>1;
   if(temporal)for(const k of ['target','status','availableLayers','missingLayers'])add('limitation',[...prefix,k],data[k]);
   for(const tier of ['primaryEvidence','structuralEvidence','conditionalEvidence','latentEvidence']){
    const kind=tier==='conditionalEvidence'||tier==='latentEvidence'?'conditional':temporal?'temporal':'structural';
    // Each tier's fields have their own reference; never cite an entire
    // mixed-tier reading packet as evidence for direct action.
    for(const [field,value] of Object.entries(data[tier]??{})){
     if(field==='actualEffect'||field==='actualFormation'||field==='effectsConfirmed')continue;
     if(Array.isArray(value)&&!value.length)continue;
     add(kind,[...prefix,tier,field],value);
    }
   }
  }
 }
 const instructions=[
  'Use only the selected reference stems, sampled time and supplied evidence. This is an extended structural reading, not a new classical pattern or useful-element judgment.',
  'Explain primaryEvidence first: exposed stems, branch contacts and palace position. Contact is not confirmed efficacy.',
  'Use structuralEvidence as seasonal, root and group context. Roots and hidden constituents are not independent exposed actors; group membership is not transformation.',
  'Only discuss conditionalEvidence or latentEvidence when explicitly supplied. Label them as conditional or inventory, not a direct effect, confirmed formation or prediction.',
  'Never use latent or conditional references as evidence for direct structural or temporal claims. A missing tier or transit layer is not evidence of absence.',
  'Do not infer a specific person, outcome, health condition, or event from a palace, star, or relation. Do not rank strength from actor counts.',
  'For a restricted chart explain only limitations. Write natural language in the requested language, cite supplied E IDs for each claim, and acknowledge limitations.'
 ];
 return {version:EXPLANATION_CONTRACT_VERSION,language,status:packet.status,instructions,packet,references,responseShape:{claims:[{kind:'one of allowedKinds',text:'natural language claim',evidenceIds:['E1']}],limitationsAcknowledged:true},allowedKinds:['structural','conditional','temporal','limitation'],selectionAuthority:false,semanticValidation:false};
}
