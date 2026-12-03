import {observeKinshipInventory} from './kinship-v1.mjs';
import {tenGodForStem} from '../../src/core/natal.js';

const STEMS=[...'갑을병정무기경신임계'];
const SOURCE='sanming-six-kin';
const PALACES={year:['ancestor'],month:['father','mother','siblings'],day:['spouse'],hour:['children','son-symbol','daughter-symbol']};
const OBSERVED_ROLES=['ancestor','father','mother','siblings','spouse','children','son-symbol','daughter-symbol'];
const absolute=(day,gods,polarity=null)=>STEMS.filter((s,i)=>gods.includes(tenGodForStem(day,s))&&(polarity===null||i%2===polarity));
const relative=(day,gods)=>absolute(day,gods);
const sourceRef=(clause)=>({source:SOURCE,clause});
const triAnd=xs=>xs.includes(false)?false:xs.includes(null)?null:true;

// These are clause-specific traditional symbols, not actual family facts.
// The relative spouse clause is literal for Jia; further stems use the
// explicit analogical convention and are not a distinct verified school.
export function analyzeKinshipSourceContrasts({saju,birthBasis,convention}={}){
 if(!['classical-male-chart','classical-female-chart'].includes(convention))throw Error('explicit classical chart convention required');
 if(!['verified-chart','provisional-chart'].includes(birthBasis))throw Error('invalid birth basis');
 const {n,p,relations,actors}=observeKinshipInventory(saju),completeHour=n.metadata.completeHour,day=n.dayMaster.stem;
 const female=convention==='classical-female-chart';
 const out={version:'kinship-source-contrasts-v1',birthBasis,convention,completeHour,status:birthBasis==='provisional-chart'?'unavailable':completeHour?'diagnostic':'partial',
  decisionAuthority:false,actualFamily:null,relationshipQuality:null,actors:null,palaces:null,primary:null,alternatives:null,
  limitations:['source-clause-not-actual-family','no-policy-winner','no-fallback-activation','no-event-or-child-sex-prediction']};
 if(out.status==='unavailable')return out;
 out.actors=actors;
 out.palaces=Object.entries(PALACES).map(([position,roles])=>({position,roles:[...roles],available:p[position]!==null,branch:p[position]?.branch??null,branchContacts:p[position]?relations.pairs.filter(q=>q.left===position||q.right===position).map(q=>({left:q.left,right:q.right,signals:q.branchSignals,effect:null})):null}));
 const match=(stems)=>{
  const a=actors.filter(x=>!x.isSelf&&stems.includes(x.stem));
  return {targetStems:[...stems],targetTenGods:stems.map(s=>tenGodForStem(day,s)),actorIds:a.map(x=>x.id),observed:stems.length?(a.length?true:completeHour?false:null):null};
 };
 const wealth=['편재','정재'],resource=['편인','정인'],officer=['편관','정관'],output=['식신','상관'];
 const child=female?output:officer;
 const mappings={ancestor:[],father:absolute(day,wealth,0),mother:absolute(day,resource,1),siblings:relative(day,['비견','겁재']),spouse:absolute(day,female?officer:wealth,female?0:1),
 children:relative(day,child),'son-symbol':absolute(day,child,0),'daughter-symbol':absolute(day,child,1)};
 out.primary=OBSERVED_ROLES.map(role=>({role,sourceRef:sourceRef('principal-absolute-polarity'),...match(mappings[role]),actualPerson:null,effective:null}));
 const alternatives=[];
 const add=(role,clause,stems,condition,scope)=>alternatives.push({role,sourceRef:sourceRef(clause),scope,condition,...match(stems),selected:null,effective:null});
 if(female){
  add('spouse','relative-spouse-contrast',relative(day,['정관']),true,day==='갑'?'explicit-jia-example':'analogical-extension');
  add('son-symbol','relative-output-son',relative(day,['식신']),true,'explicit-general-clause');
  add('daughter-symbol','relative-output-daughter',relative(day,['상관']),true,'explicit-general-clause');
 }
 // The question-answer fallback explicitly names Jia/Yi, Wu, Gui and Ren.
 // Do not extrapolate a general replacement law or infer an actual parent.
 const wu=match(['무']),gui=match(['계']),ren=match(['임']);
 const applies=['갑','을'].includes(day);
 const predicates={jiaOrYi:applies,primaryMotherAbsent:gui.observed===null?null:!gui.observed,fatherObserved:wu.observed,alternateMotherObserved:ren.observed};
 add('mother','jia-yi-ren-mother-fallback',applies?['임']:[],triAnd(Object.values(predicates)),'explicit-jia-yi-only');
 alternatives.at(-1).premises=predicates;
 // The final alternative parent passage has conflicting example/category
 // terminology in this electronic witness. Preserve the source issue, not
 // an invented resolution or extra mapping.
 alternatives.push({role:'parents',sourceRef:sourceRef('same-polarity-parent-alternative'),scope:'unresolved-source-wording',condition:null,targetStems:null,targetTenGods:null,actorIds:null,observed:null,selected:null,effective:null});
 out.alternatives=alternatives;
 return out;
}
