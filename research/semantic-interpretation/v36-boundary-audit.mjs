import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit';
import {analyzeUnifiedExplanation,UNIFIED_EXPLANATION_VERSION,createUnifiedEvidenceIndex,selectUnifiedTopicEvidence,UNIFIED_TOPIC_VERSION,unifiedExplanationTopics} from 'saju-kit/service';
import {readFileSync} from 'node:fs';
const counts={sourceFixtures:0,matchedBirths:0,special:0,unknownHour:0,provisional:0,topics:0,statuses:{},unmatched:[]};
const intake=JSON.parse(readFileSync(new URL('../special-formation/following-intake-v1.json',import.meta.url),'utf8'));
const ks='갑을병정무기경신임계',kb='자축인묘진사오미신유술해',cs='甲乙丙丁戊己庚辛壬癸',cb='子丑寅卯辰巳午未申酉戌亥';
const text=p=>cs[ks.indexOf(p.stem)]+cb[kb.indexOf(p.branch)];
// Recover an actual supported birth date, rather than inventing pillars or
// assigning the historical person a date. Only exact four-pillar matches.
function findBirth(ps){
 for(let y=1901;y<=2025;y++){
  if(![y,y-1].some(z=>((z-1984)%10+10)%10===cs.indexOf(ps[0][0])&&((z-1984)%12+12)%12===cb.indexOf(ps[0][1])))continue;
  for(let m=1;m<=12;m++)for(let d=1;d<=new Date(Date.UTC(y,m,0)).getUTCDate();d++){
   const hh=Math.max(0,cb.indexOf(ps[3][1])*2-1);
   const birth={y,m,d,hh,mm:30};
   let s;try{s=getSaju(birth);}catch{continue;}
   if(s.pillars.hour&&Object.values(s.pillars).map(text).join('|')===ps.join('|'))return birth;
  }
 }
 return null;
}
const targets=[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}];
function audit(birth,birthBasis){
 const u=analyzeUnifiedExplanation({birth,birthBasis,targets,gender:'남',policy:UNIFIED_EXPLANATION_VERSION});
 const p=u.natal.packet,ix=createUnifiedEvidenceIndex(u);
 counts.statuses[p.status]=(counts.statuses[p.status]??0)+1;
 if(p.status==='special'){
  counts.special++;assert.ok(p.special);assert.equal(u.natal.domainContext.status,'out-of-scope');assert.equal(u.natal.compound.status,'out-of-scope');
 }
 if(birthBasis==='provisional-chart'){assert.equal(p.status,'restricted');counts.provisional++;}
 if(birth.hh===undefined){counts.unknownHour++;assert.equal(u.chart.completeHour,false);assert.equal(u.chart.pillars.hour,null);}
 if(p.status==='restricted')assert.ok(ix.references.every(r=>r.kind==='limitation'||r.path.join('.')==='chart.pillars'));
 for(const topic of unifiedExplanationTopics){
  const s=selectUnifiedTopicEvidence(u,{topic,policy:UNIFIED_TOPIC_VERSION});counts.topics++;
  if(p.status==='restricted')assert.ok(s.evidence.every(r=>r.kind==='limitation'||r.path.join('.')==='chart.pillars'));
  if(p.status==='special'){assert.ok(s.evidence.some(r=>r.path.join('.')==='natal.packet.special'));assert.equal(s.topicRouteIds.length,0);}
  assert.equal(s.selectionAuthority,false);assert.equal(s.semanticValidation,false);
 }
}
for(const c of intake.cases){
 counts.sourceFixtures++;
 const birth=findBirth(c.pillars);
 if(!birth){counts.unmatched.push(c.id);continue;}
 counts.matchedBirths++;audit(birth,'verified-chart');
 const {hh,mm,...unknown}=birth;
 // Unknown time on a solar-term day is deliberately rejected; test it separately.
 try{getSaju(unknown);}catch(e){if(e.code==='time-required')continue;throw e;}
 audit(unknown,'verified-chart');
}
for(const birth of [{y:1991,m:7,d:12},{y:1996,m:2,d:11}]){
 audit(birth,'verified-chart');audit({...birth,hh:12,mm:0},'provisional-chart');
}
assert.ok(counts.matchedBirths>0&&counts.unknownHour>0&&counts.provisional===2);
console.log('V36_BOUNDARY '+JSON.stringify(counts));
