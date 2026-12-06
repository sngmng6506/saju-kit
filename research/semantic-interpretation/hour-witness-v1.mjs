// Research-only structural witness identity, not effective classical action.
import {hourPillar} from '../../src/core/calendar.js';
import {validateNatalPillars} from '../../src/core/natal.js';
import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';
const key=JSON.stringify;
const sorted=xs=>xs.map(key).sort().map(x=>JSON.parse(x));
const fail=()=>{throw new Error('Invalid witness evidence');};
function observe(pillars){
 const r=analyzePatternOutcomeV10({saju:{pillars},birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION});
 if(r.selectionAuthority!==false||r.integrity?.status!=='consistent')fail();
 const partial=pillars.hour===null;
 const p=r.decisionReview.conditionalInterpretation;
 if(p.status!==(partial?'partial':'conditional')||p.selectionAuthority!==false)fail();
 const actors=new Map(r.efficacyReview.mechanismReview.roleCapacity.occurrences.map(a=>[a.id,a]));
 const groups=new Map(r.access.groups.map(g=>[g.id,g]));
 const actor=id=>{
  if(groups.has(id)){
   const g=groups.get(id);if(g.effective!==null||g.transformationConfirmed!==null)fail();
   return [id,g.kind,g.element,sorted(g.positions.map(pos=>[pos,pillars[pos].branch]))];
  }
  const a=actors.get(id),q=pillars[a?.position];if(!a||!q)fail();
  return [id,q.stem,q.branch];
 };
 const edge=e=>{if(e.effective!==null)fail();return [actor(e.from),actor(e.to),e.kind];};
 const rows=new Map();
 for(const c of r.reviews){
  const cv=p.candidates.find(x=>x.candidateId===c.candidateId);if(!cv)fail();
  const rules=new Map(c.rules.map(q=>[q.id,q]));
  const entries=new Map(c.rules.flatMap(q=>q.witnesses.map(w=>[key([q.id,w.id]),{q,w}])));
  const signature=(q,w)=>{
   if(w.effective!==null)fail();
   return [q.id,sorted(Object.entries(w.roles).map(([role,id])=>[role,actor(id)])),sorted(w.edges.map(edge))];
  };
  const conditional=new Map();
  for(const list of [cv.formationRoutes,cv.breakageRoutes,cv.regulationRoutes,cv.exceptionRoutes])for(const w of list)conditional.set(key([w.ruleId,w.witnessId]),w.hypothesis);
  for(const t of cv.rescueRoutes)for(const w of t.alternatives){
   const z=entries.get(key([w.ruleId,w.witnessId]));
   if(!z||z.q.threatRuleId!==t.threat.ruleId||z.w.threatWitnessId!==t.threat.witnessId)fail();
   conditional.set(key([w.ruleId,w.witnessId]),w.hypothesis);
  }
  for(const [ref,{q,w}] of entries){
   const t=q.kind==='rescue'?entries.get(key([q.threatRuleId,w.threatWitnessId])):null;
   if(q.kind==='rescue'&&(!t||t.q.kind!=='damage'))fail();
   if(!rules.has(q.id)||q.effective!==null)fail();
   const kind=q.kind==='support'&&q.impact==='conditional-regulation-not-confirmed-support'?'regulation':q.kind;
   const identity=[c.candidateId,c.family,kind,signature(q,w),t?signature(t.q,t.w):null];
   const id=key(identity);if(rows.has(id))fail();
   const context={candidateAnchors:sorted(c.anchorIds.map(actor)),
    anchorBindings:sorted((w.anchorBindings??[]).map(b=>[actor(b.anchorId),b.targetId==null?null:actor(b.targetId),b.basis??null,b.edge?edge(b.edge):null,b.independentSlots??null])),
    edgeScreens:sorted(w.edges.map(e=>[edge(e),e.screen??null,[...(e.blockers??[])].sort()])),
    hypothesis:conditional.get(ref)??null};
   rows.set(id,context);
  }
  for(const id of conditional.keys())if(!entries.has(id))fail();
 }
 return rows;
}
export function analyzeHourWitnessResearch({saju,birthBasis}={}){
 const pillars=validateNatalPillars(saju);
 if(pillars.hour!==null||birthBasis!=='verified-chart')throw new Error('Verified fixed three pillars with missing hour required');
 const partial=observe(pillars),hours=Array.from({length:12},(_,i)=>hourPillar(pillars.day.stem,i*2));
 const complete=hours.map(hour=>observe({...pillars,hour}));
 const ids=new Set([...partial.keys(),...complete.flatMap(x=>[...x.keys()])]);
 const rows=[...ids].sort().map(id=>{
  const variants=new Map();
  complete.forEach((x,i)=>{if(!x.has(id))return;const k=key(x.get(id));if(!variants.has(k))variants.set(k,[]);variants.get(k).push(i);});
  const observedCount=[...variants.values()].reduce((n,x)=>n+x.length,0);
  return {identity:JSON.parse(id),partialObserved:partial.has(id),partialContext:partial.get(id)??null,observedCount,
   presence:observedCount===12?'all-completions':observedCount===0?'partial-only':'some-completions',
   contextInvariant:observedCount===12?variants.size===1:null,
   variants:[...variants].map(([k,branchIndices])=>({context:JSON.parse(k),branchIndices})),effective:null,selectionAuthority:false};
 });
 return {version:'hour-witness-research-v1',scope:'fixed-three-pillar-structural-witnesses',completionBranches:hours.map(h=>h.branch),rows,effective:null,selectionAuthority:false};
}
