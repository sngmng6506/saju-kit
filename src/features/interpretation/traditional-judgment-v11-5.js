import {buildWholeChartJudgment,WHOLE_CHART_VERSION} from './traditional-judgment-v11-4.js';
import {projectDomainMechanisms} from './domain-mechanisms-v1.js';
import {projectFunctionalObjectives} from './domain-functional-objectives-v1.js';
import {SajuError} from '../../core/error.js';
export const DOMAIN_JUDGMENT_VERSION='traditional-judgment-v11.5-preview';
const families={'비견':'peer','겁재':'peer','식신':'output','상관':'output','정재':'wealth','편재':'wealth','정관':'officer','편관':'officer','정인':'resource','편인':'resource'};
const domains={
 wealth:{wealth:'resource-management',output:'production-and-exchange',peer:'sharing-and-competition'},
 career:{officer:'responsibility-and-constraints',output:'production-and-expression',resource:'knowledge-and-support',wealth:'resource-management'},
 social:{officer:'responsibility-and-constraints',peer:'coordination-and-competition',output:'contribution-and-expression'},
 relationships:{peer:'reciprocity-and-boundaries',officer:'expectations-and-obligations',resource:'care-and-support',output:'communication'},
 disposition:{peer:'autonomy-and-coordination',output:'expression',wealth:'practical-exchange',officer:'structure-and-responsibility',resource:'reflection-and-learning'},
 learning:{resource:'knowledge-and-support',output:'application-and-expression'}
};
const specialStance={useful:'preferred',favorable:'support',adverse:'adverse',conditional:'conditional'};
const positive=new Set(['preferred','support']);
function summarize(rows){
 const support=rows.filter(a=>positive.has(a.stance)),adverse=rows.filter(a=>a.stance==='adverse'),mixed=rows.filter(a=>['mixed','tradeoff'].includes(a.stance));
 return mixed.length||support.length&&adverse.length?'mixed-roles':support.length?'support-roles':adverse.length?'pressure-roles':rows.length?'observed-unresolved':'not-observed';
}
// Internal projection of the same request's actual actor judgments.
// Domains are symbolic themes, not inferred real-world outcomes.
export function projectDomainJudgments(result,roles){
 const p=result.packet;
 if(!['assumed','conditional','alternative-only'].includes(p.formation.ordinaryApplicability)||result.status==='unavailable'||result.status==='partial')return {};
 const special=p.specialInterpretation;
 const ids=new Set(p.pattern?.candidateIds??[]);
 const roleByActor=new Map(special?.roles.flatMap(r=>r.actorIds.map(id=>[id,r]))??[]);
 const scope=special?'special-formation-hypothesis':p.pattern?'ordinary-pattern-hypothesis':'ordinary-family-unresolved';
 const actors=roles.map(a=>{
  const role=families[a.tenGod],sr=roleByActor.get(a.id);
  const stance=special?(specialStance[sr?.stance]??'unassigned'):p.pattern?a.stance:'alternative-only';
  const evidence=special?sr?[{purpose:'conditional-formation-maintenance',reference:sr.role}]:[]:a.evidence.filter(e=>ids.has(e.candidateId)).map(e=>({candidateId:e.candidateId,purpose:e.purpose,reference:e.reference,stance:e.stance}));
  return {actorId:a.id,role,tenGod:a.tenGod,element:a.element,stance,evidence};
 });
 return Object.fromEntries(Object.entries(domains).map(([domain,themes])=>{
  const rows=actors.filter(a=>Object.hasOwn(themes,a.role)).map(a=>({...a,theme:themes[a.role]}));
  const themesOut=Object.entries(themes).map(([role,theme])=>{
   const matches=rows.filter(a=>a.role===role);
   return {role,theme,status:summarize(matches),actorIds:matches.map(a=>a.actorId)};
  });
  return [domain,{scope,status:summarize(rows),themes:themesOut,actors:rows,actualOutcome:null}];
 }));
}
export function analyzeDomainJudgment(input){
 return buildDomainJudgment(input).result;
}
export function buildDomainJudgment(input){
 if(!input||input.policy!==DOMAIN_JUDGMENT_VERSION)throw new SajuError('pattern-policy','영역별 해석 정책을 명시해야 합니다.');
 return projectDomainBundle(buildWholeChartJudgment({...input,policy:WHOLE_CHART_VERSION}));
}
// Internal composition only; public callers cannot provide precomputed evidence.
export function projectDomainBundle({result,roles,routes,functionalReadings}){
 const domains=projectDomainJudgments(result,roles);
 const mechanisms=projectDomainMechanisms(result.packet,routes,roles);
 const objectives=projectFunctionalObjectives(result.packet,functionalReadings,roles);
 for(const [id,domain] of Object.entries(domains)){
  domain.mechanisms=mechanisms.filter(m=>m.domains.includes(id));
  domain.functionalObjectives=objectives.filter(m=>m.domains.includes(id));
 }
 return {anchorBindings:routes.map(c=>({candidateId:c.candidateId,family:c.family,anchorIds:c.patternAnchors.map(a=>a.id)})),result:{...result,version:DOMAIN_JUDGMENT_VERSION,domains,limitations:[...result.limitations,'domain-themes-are-symbolic-not-personality-or-life-predictions','no-domain-score-or-occupation-selection','no-gendered-kinship-assignment']}};
}
