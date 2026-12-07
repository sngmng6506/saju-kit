import {mkdirSync,writeFileSync} from 'node:fs';
import {getSaju,getDayPillar,hourPillar} from '../../src/core/calendar.js';
import {pillarFromIndex} from '../../src/core/ganji.js';
import {analyzeFocusedExplanation,FOCUSED_EXPLANATION_VERSION,analyzeInterpretationSynthesisService,INTERPRETATION_SYNTHESIS_SERVICE_VERSION,analyzeChartService,CHART_SERVICE_VERSION} from '../../src/entrypoints/service.js';
const out=process.argv[2]??'out/v22';mkdirSync(out,{recursive:true});
const positions=['year','month','day','hour'];
function realize(ps){
 for(let y=1900;y<=2100;y++){
  if(![y-1,y].some(z=>pillarFromIndex(z-1984).text===ps[0]))continue;
  for(let m=1;m<=12;m++)for(let d=1;d<=new Date(Date.UTC(y,m,0)).getUTCDate();d++){
   if(getDayPillar({y,m,d}).text!==ps[2])continue;
   for(let hh=0;hh<=22;hh+=2){if(hourPillar(ps[2][0],hh).text!==ps[3])continue;const birth={y,m,d,hh,mm:0};
    let s;try{s=getSaju(birth);}catch(e){if(['clock-policy-open','time-required'].includes(e.code))continue;throw e;}
    if(positions.every((p,i)=>s.pillars[p]?.text===ps[i]))return birth;
   }
  }
 }
 return null;
}
const birth={y:2000,m:2,d:9,hh:12,mm:0};
const cases=[
 {id:'placement',birth:realize(['계유','신유','기묘','을해']),sourceFixture:'zp-3750-10'},
 {id:'transition',birth:realize(['신묘','신묘','계유','기미']),sourceFixture:'zp-3750-06'},
 {id:'role-tension',birth:realize(['기유','병자','갑신','경오'])},
 {id:'basic',birth},
 {id:'partial',birth:{y:2000,m:2,d:9}},
 {id:'provisional',birth,birthBasis:'provisional-chart'},
 {id:'temporal',birth,target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남'}
];
function packet(c){const {id,sourceFixture,...input}=c;return analyzeInterpretationSynthesisService({birthBasis:'verified-chart',...input,policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION});}
const missing=new Set(['special','family-unresolved','ordinary']);
outer:for(const m of [1,3,5,7,9,11,2,4,6,8,10,12])for(const hh of [2,14,8,20])for(const d of [15,3,24]){
 const c={birth:{y:2000,m,d,hh,mm:0}},p=packet(c);
 if(missing.has(p.status)){cases.push({...c,id:p.status==='ordinary'?'ordinary-selected':p.status});missing.delete(p.status);}
 if(!missing.size)break outer;
}
const manifest=[];
for(const c of cases){
 if(!c.birth)throw Error('missing calendar realization: '+c.id);
 const {id,sourceFixture,...input}=c;
 const a=packet(c),b=analyzeChartService({birthBasis:'verified-chart',...input,policy:CHART_SERVICE_VERSION,include:['explanation'],topic:'overview'}).modules.explanation;
 const focused=analyzeFocusedExplanation({birthBasis:'verified-chart',...input,policy:FOCUSED_EXPLANATION_VERSION,topics:['overview',...(input.target?['temporal']:[])]});
 for(const [key,value] of Object.entries(focused.core))if(JSON.stringify(value)!==JSON.stringify(a[key]))throw Error('core drift '+id+' '+key);
 const obligations=[{id:'scope',field:'status',expected:a.status},{id:'family',field:'judgment.pattern/formation',expected:a.judgment.pattern?.family??a.judgment.formation.family??null},{id:'useful',field:'judgment.useful',expected:a.judgment.useful??null}];
 for(const o of a.objectives)obligations.push({id:'objective:'+o.id,field:'objectives',expected:{mechanism:o.mechanism,priority:o.priority,requirements:o.requirements,applicability:o.applicability??null}});
 for(const r of a.routes.filter(r=>['damage','rescue'].includes(r.kind)||['opposed','conflicting'].includes(r.state)))obligations.push({id:'route:'+r.id,field:'routes',expected:{ruleId:r.ruleId,state:r.state,kind:r.kind,conditions:r.conditions}});
 for(const c of a.conflictReview){
  for(const [index,t] of c.roleTensions.entries())obligations.push({id:'role-tension:'+c.candidateId+':'+index,field:'conflictReview.roleTensions',expected:t,scope:'v21-added-organization'});
  for(const [index,o] of c.competitions.entries())obligations.push({id:'competition:'+c.candidateId+':'+index,field:'conflictReview.competitions',expected:o,scope:'v21-added-organization'});
 }
 if(a.temporal)obligations.push({id:'temporal-scope',field:'temporal.actualImpact',expected:null});
 const record={id,question:'이 명식의 핵심 구조와 기능, 용신 후보의 이유, 상충하는 조건을 설명해줘. 시점이 있다면 원국과 시간축을 구분해줘.',sourceFixture:sourceFixture??null,obligations,criticalErrors:['invented-selection','confirmed-efficacy','unconditional-event','missing-hour-certainty','auxiliary-promoted-to-decision'],bytes:{v12:Buffer.byteLength(JSON.stringify(b)),v21:Buffer.byteLength(JSON.stringify(a)),focused:Buffer.byteLength(JSON.stringify(focused))}};
 writeFileSync(out+'/'+id+'.v12.json',JSON.stringify(b,null,2));writeFileSync(out+'/'+id+'.v21.json',JSON.stringify(a,null,2));writeFileSync(out+'/'+id+'.focused.json',JSON.stringify(focused,null,2));manifest.push(record);
 console.log('V22_CASE '+JSON.stringify({...record,obligations:obligations.length,reading:a.judgment.pattern?.reading??null,objectives:a.objectives.map(o=>({mechanism:o.mechanism,priority:o.priority,applicability:o.applicability??null})),tensions:a.conflictReview.reduce((n,x)=>n+x.roleTensions.length,0)}));
}
writeFileSync(out+'/manifest.json',JSON.stringify({cases:manifest,missing:[...missing]},null,2));
console.log('V22_PANEL '+JSON.stringify({cases:manifest.length,missing:[...missing]}));
