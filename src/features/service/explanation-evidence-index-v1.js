// Additive preview; no new judgment authority.
import {buildExplanationCoverage} from './explanation-coverage-v1.js';
import {EXPLANATION_CONTRACT_VERSION} from './explanation-contract-v1.js';
export function indexExplanationEvidence(contract){
 if(contract?.version!==EXPLANATION_CONTRACT_VERSION||contract.status!==contract.packet?.status||!Array.isArray(contract.references))throw new TypeError('Trusted contract required');
 const coverage=buildExplanationCoverage(contract),ids=new Set(),sections=new Map();
 const coreGroups={judgment:'native-judgment',special:'native-judgment',alternatives:'review-conditions',objectives:'functional-objectives',units:'structural-evidence',routes:'structural-evidence',conflictReview:'review-conditions',conditions:'review-conditions',recoveryLinks:'review-conditions',priority:'review-conditions',actors:'occurrence-context'};
 const order=['scope','native-judgment','functional-objectives','structural-evidence','review-conditions','occurrence-context','temporal','auxiliary-context','reading-primary','reading-structural','reading-conditional','reading-latent','other'];
 for(const r of contract.references){
  if(typeof r.id!=='string'||ids.has(r.id)||!Array.isArray(r.path)||!r.path.length)throw new TypeError('Invalid native reference');
  ids.add(r.id);
  const [root,field,index]=r.path;
  const value=r.path.reduce((o,k)=>o!=null&&Object.hasOwn(o,k)?o[k]:undefined,contract.packet);
  if(value===undefined||value===null)throw new TypeError('Missing native reference value');
  const readingTier=r.path.find(k=>['primaryEvidence','structuralEvidence','conditionalEvidence','latentEvidence'].includes(k));
  const readingSections={primaryEvidence:'reading-primary',structuralEvidence:'reading-structural',conditionalEvidence:'reading-conditional',latentEvidence:'reading-latent'};
  const section=root==='readingEvidence'?(readingSections[readingTier]??'scope'):root==='core'?(coreGroups[field]??'other'):root==='methods'?'review-conditions':root==='temporal'?'temporal':root==='auxiliary'||root==='domains'?'auxiliary-context':['status','judgmentStatus','limitations','coverage','pillars'].includes(root)?'scope':'other';
  const groups=coverage.groups.filter(g=>g.evidenceIds.includes(r.id)).map(g=>({id:g.id,level:g.level}));
  const labels=[];
  if(root==='core'&&field==='objectives'&&typeof value.priority==='string')labels.push(value.priority);
  if(root==='core'&&field==='routes'&&typeof value.state==='string')labels.push(value.state);
  if(root==='core'&&['conflictReview','conditions','alternatives','recoveryLinks'].includes(field))labels.push(field);
  const rows=sections.get(section)??[];
  rows.push({evidenceId:r.id,kind:r.kind,groups,labels});
  sections.set(section,rows);
 }
 return {version:'explanation-evidence-index-v1-preview',status:contract.status,sections:order.filter(id=>sections.has(id)).map(id=>({id,rows:sections.get(id)})),selectionAuthority:false,semanticValidation:false,withinSectionOrder:null,limitations:['presentation-index-not-effect-ranking','all-native-references-retained','coverage-required-means-group-not-every-reference','no-context-pruning']};
}
