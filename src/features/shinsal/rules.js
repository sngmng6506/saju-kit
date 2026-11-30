import {STEMS,BRANCHES,mod,pillarFromIndex} from '../../core/ganji.js';
import {SajuError} from '../../core/error.js';
import {getYeokmaBranch} from '../../core/year-signals.js';
import {getJisalBranch} from '../movement-v6/year-signals.js';

// Named correspondences only. Sources and variant scope: docs/shinsal-v1.md.
const TIAN=['축미','자신','해유','해유','축미','자신','축미','인오','묘사','묘사'];
const WEN=[...'사오신유신유해자인묘'];
const TAI=['자오','자오','묘유','묘유','진술축미','진술축미','인해','인해','사신','사신'];
const BLADE=['묘',null,'오',null,'오',null,'유',null,'자',null];
const BAI=['갑진','을미','병술','정축','무진','임술','계축'];
const KUI=['경진','경술','임진','무술'];
const TWELVE=['geopsal','jaesal','cheonsal','jisal','nyeonsal','wolsal','mangsin','jangseong','banan','yeokma','yukhae','hwagae'];
const NAMES={geopsal:'겁살',jaesal:'재살',cheonsal:'천살',jisal:'지살',nyeonsal:'년살',wolsal:'월살',mangsin:'망신살',jangseong:'장성살',banan:'반안살',yeokma:'역마살',yukhae:'육해살',hwagae:'화개살',dohwa:'도화살',cheonEul:'천을귀인',munchang:'문창귀인',taegeuk:'태극귀인',yangin:'양인살',baekho:'백호대살',goegang:'괴강살',gongmang:'공망'};
export function shinsalLabel(id){return NAMES[id];}
export function twelveForBranch(branch){
 const growth=BRANCHES.indexOf(getJisalBranch(branch));
 const horse=getYeokmaBranch(branch);
 const rows=TWELVE.map((id,i)=>({id,branch:BRANCHES[mod(growth+i-3,12)]}));
 if(rows[9].branch!==horse)throw new SajuError('shinsal-invariant','역마 기준 불일치');
 return rows;
}
export function voidBranches(pillar){
 const i=Array.from({length:60},(_,i)=>pillarFromIndex(i)).findIndex(p=>p.text===pillar?.text&&p.stem===pillar.stem&&p.branch===pillar.branch);
 if(i<0)throw new SajuError('pillar','공망 기준 간지가 올바르지 않습니다.');
 const start=Math.floor(i/10)*10;
 return [BRANCHES[mod(start+10,12)],BRANCHES[mod(start+11,12)]];
}
export function shinsalRules(pillars){
 const day=pillars.day,si=STEMS.indexOf(day.stem);
 const r=(id,ruleId,basisPosition,basisField,targets,matchField='branch',positions=null)=>({id,ruleId,basisPosition,basisField,basisValue:pillars[basisPosition][basisField],targets,matchField,positions});
 return [
 r('cheonEul','cheon-eul-dual-day-stem-v1','day','stem',[...TIAN[si]]),
 r('munchang','munchang-modern-day-stem-v1','day','stem',[WEN[si]]),
 r('taegeuk','taegeuk-modern-day-stem-v1','day','stem',[...TAI[si]]),
 r('yangin','yangin-yang-stems-only-v1','day','stem',BLADE[si]?[BLADE[si]]:[]),
 r('gongmang','gongmang-day-xun-two-branches-v1','day','text',voidBranches(day),'branch',['year','month','hour']),
 r('goegang','goegang-four-day-pillars-v1','day','text',KUI,'text',['day']),
 ...['year','month','day','hour'].filter(p=>pillars[p]).map(p=>r('baekho','baekho-modern-seven-all-pillars-v1',p,'text',BAI,'text',[p])),
 ...['year','day'].flatMap(p=>{
  const rows=twelveForBranch(pillars[p].branch);
  // Yeonsal and dohwa are the same branch assignment in this convention;
  // report one observation with an alias, not two independent hits.
  return rows.map(x=>r(x.id,'twelve-forward-'+p+'-branch-v1',p,'branch',[x.branch]));
 })
 ];
}
