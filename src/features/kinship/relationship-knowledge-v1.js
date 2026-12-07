import {analyzeKinship,observeKinshipInventory} from './kinship-v1.js';
import {analyzeKinshipSourceContrasts} from './kinship-source-contrasts-v1.js';
import {SajuError} from '../../core/error.js';
export const RELATIONSHIP_KNOWLEDGE_VERSION='relationship-knowledge-v1-preview';
const topics={
 romance:{label:'연애와 관계 형성',roles:['spouse'],positions:['day'],themes:['reciprocity-and-boundaries','communication']},
 marriage:{label:'배우자 관계',roles:['spouse'],positions:['day'],themes:['expectations-and-obligations','communication']},
 parents:{label:'부모 관계',roles:['father','mother'],positions:['year','month'],themes:['care-and-support','expectations-and-obligations']},
 siblings:{label:'형제자매 관계',roles:['siblings'],positions:['month'],themes:['reciprocity-and-boundaries']},
 children:{label:'자녀 관계',roles:['children'],positions:['hour'],themes:['care-and-support','communication']},
 family:{label:'가족 관계 종합',roles:['ancestor','father','mother','siblings','spouse','children'],positions:['year','month','day','hour'],themes:['reciprocity-and-boundaries','expectations-and-obligations','care-and-support','communication']}
};
export function projectRelationshipKnowledge(saju,k,{birthBasis,convention,topic='family'}){
 if(!Object.hasOwn(topics,topic))throw new SajuError('relationship-topic','관계 해설 주제를 확인해 주세요.');
 if(convention!==undefined&&!['classical-male-chart','classical-female-chart'].includes(convention))throw new SajuError('kinship-convention','전통 육친 배속 관례를 확인해 주세요.');
 const spec=topics[topic],restricted=birthBasis==='provisional-chart';
 const base={version:RELATIONSHIP_KNOWLEDGE_VERSION,topic,label:spec.label,convention:convention??null,empiricallyValidated:false,actualFamily:null,relationshipQuality:null,limitations:['traditional-source-specific-symbols','no-actual-person-or-family-outcome','no-relationship-quality-or-event-prediction','no-source-winner-or-fallback-activation']};
 if(restricted)return {...base,status:'restricted',palaces:[],sources:[],actorLinks:[],context:null};
 const inv=observeKinshipInventory(saju);
 const sources=[];
 if(convention==='classical-male-chart')sources.push(analyzeKinship({saju,birthBasis,convention,policy:'ziping-kinship-relative-v1'}));
 if(convention)sources.push(analyzeKinshipSourceContrasts({saju,birthBasis,convention}));
 const relevantSources=sources.map(s=>({...s,...(s.roles?{roles:s.roles.filter(r=>spec.roles.includes(r.role))}:{primary:s.primary.filter(r=>spec.roles.includes(r.role)),alternatives:s.alternatives.filter(r=>spec.roles.includes(r.role)||(r.role==='parents'&&topic==='parents'))})}));
 const roles=k.tenGodKnowledge.tenGods.flatMap(g=>g.occurrences);
 const actorLinks=inv.actors.filter(a=>!a.isSelf).map(a=>{
  const matches=roles.filter(r=>r.position===a.position&&r.layer===a.layer&&r.stem===a.stem);
  return {sourceActorId:a.id,actorId:matches.length===1?matches[0].actorId:null,stance:matches.length===1?matches[0].stance:null,effective:null};
 });
 const d=k.domainKnowledge.domains.relationships;
 return {...base,status:inv.n.metadata.completeHour?'diagnostic':'partial',palaces:spec.positions.map(position=>({position,available:!!inv.p[position],pillar:inv.p[position]??null,contacts:inv.relations.pairs.filter(p=>p.left===position||p.right===position),actualEffect:null})),sources:relevantSources,actorLinks,context:k.profile.status==='restricted'||!d?null:{structure:k.profile.structure,useful:k.profile.useful,themes:d.topics.filter(t=>spec.themes.includes(t.theme)),mechanisms:k.profile.mechanisms},limitations:[...base.limitations,...(!convention?['explicit-convention-required-for-star-assignment']:[])]};
}
