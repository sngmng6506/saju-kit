import {outcomeRules,OUTCOME_SOURCE} from '../../src/features/pattern/outcome-rules.js';
import {elementRelation,stemInfo} from '../../src/core/elements.js';
import {stemCombination} from '../../src/core/relations.js';
import {tenGodForStem} from '../../src/core/natal.js';
import {getHiddenStems} from '../../src/core/hidden-stems.js';

// Reuse the native rule definitions. Only incoming visible stems may
// fill ordinary non-anchor roles, as in the native witness contract.
// Natal month anchors and day reference never migrate to a transit.
export function enumerateTemporalRoutes({family,candidateId,actors,anchorIds,arrivals}){
 const native=actors.filter(a=>a.layer==='visible'&&a.id!=='visible:day');
 const incoming=arrivals.flatMap(l=>l.arrivals.filter(a=>a.location==='stem').map(a=>({id:'transit:'+l.layer+':stem',position:l.layer,layer:'visible',stem:a.stem,element:a.element,tenGod:a.tenGod,transit:true})));
 const byId=new Map([...actors,...incoming].map(a=>[a.id,a]));
 const pool=s=>s==='anchor'?anchorIds.map(id=>byId.get(id)).filter(Boolean):s==='day'?actors.filter(a=>a.id==='visible:day'):[...native,...incoming].filter(a=>s.includes(a.tenGod));
 const slot=a=>a.position+':'+a.layer;
 const link=(a,b,k)=>{
  if(k==='combine')return a.layer==='visible'&&b.layer==='visible'&&!!stemCombination(a.stem,b.stem);
  const r=elementRelation(a.element,b.element);return r.type===k&&r.direction==='left-to-right';
 };
 const results=new Map(),out=[];
 const natalRules=new Set();
 for(const def of outcomeRules(family)){
  const seeds=def.kind==='rescue'?(results.get(def.threat)??[]):[{bindings:{},witnessId:null}];
  const witnesses=[];
  for(const seed of seeds){
   let rows=[seed.bindings];
   for(const [role,selector] of Object.entries(def.roles))rows=rows.flatMap(row=>pool(selector).filter(a=>!Object.values(row).some(b=>slot(a)===slot(b))).map(a=>({...row,[role]:a})));
   for(const row of rows){
    if(!def.edges.every(([a,b,k])=>link(row[a],row[b],k)))continue;
    const witnessId=def.id+':'+Object.entries(row).map(([k,a])=>k+'='+a.id).join('|');
    const layers=[...new Set(Object.values(row).filter(a=>a.transit).map(a=>a.position))];
    witnesses.push({bindings:row,witnessId});
    if(!layers.length){natalRules.add(def.id);continue;}
    out.push({candidateId,family,ruleId:def.id,witnessId,kind:def.kind,participants:Object.entries(row).map(([role,a])=>({role,actorId:a.id,stem:a.stem,tenGod:a.tenGod,element:a.element})),edges:def.edges.map(([a,b,kind])=>({from:row[a].id,to:row[b].id,kind,effective:null})),requiredTransitLayers:layers,threat:def.threat?{ruleId:def.threat,witnessId:seed.witnessId}:null,conditions:[...def.unresolved],source:OUTCOME_SOURCE,status:'new-structural-witness',effective:null});
   }
  }
  results.set(def.id,witnesses);
 }
 return out.map(w=>({...w,novelty:natalRules.has(w.ruleId)?'additional-binding':'new-rule-type'}));
}
export function projectTemporalNewRoutes(natal,chart,arrivals,anchorBindings){
 if(!arrivals.length||natal.packet.specialInterpretation||!natal.packet.pattern)return [];
 const actors=Object.entries(chart.pillars).flatMap(([position,p])=>p?[{id:'visible:'+position,position,layer:'visible',stem:p.stem,...stemInfo(p.stem),tenGod:tenGodForStem(chart.pillars.day.stem,p.stem)},...getHiddenStems(p.branch).map(h=>({id:'hidden:'+position+':'+h.stem,position,layer:'hidden',stem:h.stem,element:h.element,tenGod:tenGodForStem(chart.pillars.day.stem,h.stem)}))]:[]);
 return anchorBindings.filter(c=>natal.packet.pattern.candidateIds.includes(c.candidateId)).flatMap(c=>enumerateTemporalRoutes({family:c.family,candidateId:c.candidateId,actors,anchorIds:c.anchorIds,arrivals}));
}
