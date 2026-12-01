import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
import {evaluateOperationalCorpus,POLICY_VERSION} from './operational-policy.mjs';
const slots=['year','month','day','hour'];
const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
const pairs={甲己:'earth',乙庚:'metal',丙辛:'water',丁壬:'wood',戊癸:'fire'};
const target=(a,b)=>pairs[a+b]??pairs[b+a]??null;
const distance=(a,b)=>a.filter((p,i)=>p!==b[i]).length;
const frozen='4a6e2ef15df879c41749d8a7fd683776f777128b';
export function loadTextualHoldout(){return JSON.parse(readFileSync(new URL('./classical-holdout-v1.json',import.meta.url),'utf8'));}
export function validateTextualHoldout(dataset,development=loadClassicalDevelopment()){
 if(dataset?.version!=='transformation-textual-holdout-v1'||dataset.frozenPolicyCommit!==frozen||!Array.isArray(dataset.cases)||!dataset.cases.length)throw Error('scope');
 const ids=new Set(),charts=new Set(),eligible=[],excluded=[];
 for(const c of dataset.cases){
  const source=dataset.sources?.[c.sourceId],s=c.sourceReading;
  if(typeof c.id!=='string'||!c.id||ids.has(c.id)||!source||!Array.isArray(source.witnesses)||new Set(source.witnesses).size<2||!source.witnesses.every(x=>x.startsWith('https://')))throw Error('source inventory');
  if(!Array.isArray(c.pillars)||c.pillars.length!==4||c.pillars.some(p=>typeof p!=='string'||p.length!==2||!stems.includes(p[0])||!branches.includes(p[1])||stems.indexOf(p[0])%2!==branches.indexOf(p[1])%2)||charts.has(c.pillars.join(' ')))throw Error('chart identity');
  if(!s||![null,'transformed','not-transformed'].includes(s.formation)||![null,'genuine','jiahua'].includes(s.quality)||!['explicit','contextual','ambiguous'].includes(s.certainty)||!['candidate','pair-group','chart'].includes(s.scope)||typeof s.anchor!=='string'||!s.anchor||!Array.isArray(c.candidateIds)||!c.candidateIds.length||new Set(c.candidateIds).size!==c.candidateIds.length)throw Error('label scope');
  const targets=c.candidateIds.map(id=>{const [a,b,...rest]=id.split(':'),i=slots.indexOf(a),j=slots.indexOf(b);if(rest.length||i<0||j<=i)throw Error('candidate identity');return target(c.pillars[i][0],c.pillars[j][0]);});
  if(targets.some(t=>!t))throw Error('not a canonical stem pair');
  const near=development.cases.filter(d=>distance(c.pillars,d.pillars)<=1).map(d=>d.id);
  const reasons=[];
  if(near.length)reasons.push('near-development');
  if(targets.some(t=>t!==c.target))reasons.push('alternate-target');
  if(s.scope!=='candidate'||c.candidateIds.length!==1)reasons.push('group-label');
  if(s.certainty!=='explicit'||s.formation===null&&s.quality===null)reasons.push('unclear-label');
  if(c.exclusion==='transcription-and-group'&&reasons.includes('group-label')&&c.note)reasons.push('transcription-and-group');
  if(reasons.length&&!reasons.includes(c.exclusion)||!reasons.length&&c.exclusion!==null)throw Error('exclusion mismatch '+c.id);
  ids.add(c.id);charts.add(c.pillars.join(' '));
  if(reasons.length)excluded.push({id:c.id,reason:c.exclusion,allReasons:reasons,nearDevelopmentIds:near});
  else eligible.push(c);
 }
 return {eligible,excluded};
}
export function replayTextualHoldout(dataset=loadTextualHoldout()){
 const {eligible,excluded}=validateTextualHoldout(dataset);
 const evaluated=evaluateOperationalCorpus({cases:eligible},chartFromReference);
 if(evaluated.version!==POLICY_VERSION)throw Error('policy version');
 return {...evaluated,scope:'separately-collected-textual-evaluation-not-empirical-gold',frozenPolicyCommit:frozen,totalCollected:dataset.cases.length,excluded};
}
