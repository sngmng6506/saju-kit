import assert from 'node:assert/strict';
import {getSaju,getDayPillar,hourPillar} from '../src/core/calendar.js';
import {pillarFromIndex} from '../src/core/ganji.js';
import {tenGodForStem} from '../src/core/natal.js';
import {analyzeInterpretationSynthesisService as analyze,INTERPRETATION_SYNTHESIS_SERVICE_VERSION as policy} from '../src/entrypoints/service.js';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../src/features/interpretation/chart-knowledge-v12.js';
const seeds=[['placement',['계유','신유','기묘','을해']],['transition',['신묘','신묘','계유','기미']],['competition',['정묘','신묘','계유','기미']],['tuo',['임진','갑진','병술','무술']]];
const hours=[0,2,4,6,8,10,12,14,16,18,20,22],positions=['year','month','day','hour'];
const result={exact:{},screened:0,analyzed:0,objectives:{},priorities:{},special:{},tensions:0,competitions:0,examples:[],clockExcluded:0};
const seen=new Set(),inc=(o,k)=>o[k]=(o[k]??0)+1;
function run(birth,saju,label){
 const key=positions.map(p=>saju.pillars[p].text).join('/');
 if(seen.has(key))return;seen.add(key);
 const i={birth,birthBasis:'verified-chart',policy},a=analyze(i),k=buildChartKnowledge({...i,policy:CHART_KNOWLEDGE_VERSION}).knowledge;
 assert.deepEqual(a.judgment,k.judgment);
 const routes=new Map(a.routes.map(r=>[r.id,r]));
 for(const o of a.objectives){inc(result.objectives,o.mechanism);inc(result.priorities,o.priority);if(o.routeBinding.routeId)assert.equal(routes.get(o.routeBinding.routeId)?.candidateId,o.candidateId);}
 const tensions=a.conflictReview.flatMap(c=>c.roleTensions),competitions=a.conflictReview.flatMap(c=>c.competitions);
 for(const x of tensions){const p=routes.get(x.positiveRouteId),d=routes.get(x.damageRouteId);assert.equal(p.candidateId,d.candidateId);assert.equal(p.participants[x.positiveRole].id,d.participants.obstacle.id);assert.equal(x.effectiveInterference,null);}
 for(const x of competitions){assert.ok(a.objectives.some(o=>o.id===x.objectiveId));assert.equal(x.selection,null);assert.ok(x.alternativeRouteBindings.every(b=>!b.routeId||routes.has(b.routeId)));}
 if(a.special)inc(result.special,a.special.family);
 result.tensions+=tensions.length;result.competitions+=competitions.length;result.analyzed++;
 if((a.objectives.length||tensions.length||a.special)&&result.examples.length<30)result.examples.push({label,pillars:key,family:a.judgment.pattern?.family??a.special?.family??null,reading:a.judgment.pattern?.reading??null,objectives:a.objectives.map(o=>[o.mechanism,o.priority,o.applicability??null]),tensions:tensions.length,competitions:competitions.length});
}
function chart(b){try{return getSaju(b);}catch(e){if(e.code==='clock-policy-open'||e.code==='time-required'){result.clockExcluded++;return null;}throw e;}}
for(const [label,ps] of seeds){
 result.exact[label]=0;
 for(let y=1900;y<=2100;y++){
  // The year pillar repeats every 60 years. Include January of next year.
  if(![y-1,y].some(z=>pillarFromIndex(z-1984).text===ps[0]))continue;
  for(let m=1;m<=12;m++)for(let d=1;d<=new Date(Date.UTC(y,m,0)).getUTCDate();d++){
   if(getDayPillar({y,m,d}).text!==ps[2])continue;
   for(const hh of hours){if(hourPillar(ps[2][0],hh).text!==ps[3])continue;
    const birth={y,m,d,hh,mm:0},s=chart(birth);if(!s?.pillars.hour||positions.some((p,i)=>s.pillars[p].text!==ps[i]))continue;
    result.exact[label]++;run(birth,s,label);
   }
  }
 }
}
// Target visible triads before expensive full judgment. Search ordinary
// calendar charts with food/wealth/killing or food/owl/killing signatures.
// Month principal and actual selected family are checked by native engine.
outer:for(let y=1970;y<=2026;y++)for(let m=1;m<=12;m++)for(let d=2;d<=27;d+=2){
 const day=getDayPillar({y,m,d}),b0={y,m,d,hh:12,mm:0},s0=chart(b0);if(!s0?.pillars.hour)continue;
 for(const hh of hours){
  const h=hourPillar(day.stem,hh),g=[s0.pillars.year.stem,s0.pillars.month.stem,h.stem].map(st=>tenGodForStem(day.stem,st));
  if(!g.includes('편관')||!(g.includes('식신')&&g.some(x=>['정재','편재'].includes(x))||g.includes('편인')&&g.some(x=>['정재','편재','편인'].includes(x))))continue;
  const birth={y,m,d,hh,mm:0},s=chart(birth);if(!s?.pillars.hour)continue;
  result.screened++;run(birth,s,'visible-triad-screen');
  if(result.analyzed>=300||result.objectives['positioned-food-wealth-killing']&&result.competitions&&result.tensions)break outer;
 }
}
console.log('V21_TARGETED '+JSON.stringify(result));
