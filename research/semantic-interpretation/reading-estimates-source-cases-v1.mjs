// Compares reading-estimates pattern-use picks with the use the 子平真詮 family
// chapters state for their own example charts. Pillars and labels were taken from
// the donglishuzhai.net pages named per case; civil inputs are searched to
// reproduce the printed pillars, so they are not the subjects' dates.
import {getSaju} from '../../src/core/calendar.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../../src/features/service/comprehensive-chart-v1.js';

const H='甲乙丙丁戊己庚辛壬癸',HK='갑을병정무기경신임계',B='子丑寅卯辰巳午未申酉戌亥',BK='자축인묘진사오미신유술해';
const ko=p=>HK[H.indexOf(p[0])]+BK[B.indexOf(p[1])];
const ch=c=>`https://donglishuzhai.net/chapter/${c}.html`;
// expect: day-master-relative groups the source uses; any one counts as agreement.
export const CASES=Object.freeze([
 ['killing',3752,'無名','乙亥 乙酉 乙卯 丁丑','煞用食制',['output']],
 ['killing',3752,'脫脫丞相','壬辰 甲辰 丙戌 戊戌','煞用食制',['output']],
 ['killing',3752,'何參政','丙寅 戊戌 壬戌 辛丑','七煞用印',['resource']],
 ['killing',3752,'周丞相','戊戌 甲子 丁未 庚戌','有煞而用財',['wealth']],
 ['killing',3752,'劉運使','甲申 乙亥 丙戌 庚寅','有煞而用財',['wealth']],
 ['killing',3752,'趙員外','戊辰 甲寅 戊寅 戊午','有煞無食制而用刃',['peer']],
 ['hurting-officer',3754,'史春芳','壬午 己酉 戊午 庚申','傷官用財',['wealth']],
 ['hurting-officer',3754,'羅狀元','甲子 乙亥 辛未 戊子','化傷爲財',['wealth']],
 ['hurting-officer',3754,'秦龍圖','己卯 丁丑 丙寅 庚寅','財傷有情',['wealth']],
 ['hurting-officer',3754,'索羅平','壬申 丙午 甲午 壬申','傷官佩印',['resource']],
 ['hurting-officer',3754,'都統制','丁酉 己酉 戊子 壬子','傷官兼用財印',['wealth','resource']],
 ['hurting-officer',3754,'一丞相','壬戌 己酉 戊午 丁巳','傷官兼用財印',['wealth','resource']],
 ['hurting-officer',3754,'蔡貴妃','己未 丙子 庚子 丙子','傷官用煞印',['officer','resource']],
 ['hurting-officer',3754,'夏閣老','壬寅 丁未 丙寅 壬辰','傷官用煞印',['officer','resource']],
 ['hurting-officer',3754,'丞相之格','戊申 甲子 庚午 丁丑','傷官用官',['officer']],
 ['hurting-officer',3754,'鄭丞相','丙申 己亥 辛未 己亥','傷官用官',['officer']],
 ['hurting-officer',3754,'章丞相','甲子 壬申 己亥 辛未','傷官用官',['officer']],
 ['resource',3748,'印透七煞例','庚戌 戊子 甲戌 乙亥','印透七煞',['officer']],
 ['resource',3748,'張參政','丙寅 戊戌 辛酉 戊子','印透官',['officer']],
 ['resource',3748,'朱尚書','丙戌 戊戌 辛未 壬辰','印透官',['officer']],
 ['resource',3748,'臨淮侯','乙亥 己卯 丁酉 壬寅','印透官',['officer']],
 ['resource',3748,'李狀元','戊戌 乙卯 丙午 乙亥','印用傷食',['output']],
 ['resource',3748,'茅狀元','己巳 癸酉 癸未 庚申','印用偏官',['officer']],
 ['resource',3748,'馬參政','壬寅 戊申 壬辰 壬寅','印用偏官',['officer']],
 ['resource',3748,'孫布政','乙丑 辛巳 己巳 庚午','用煞兼帶傷食',['officer','output']],
 ['resource',3748,'汪侍郎','辛酉 丙申 壬申 辛亥','印多而用財',['wealth']],
 ['resource',3748,'牛監簿','庚寅 乙酉 癸亥 丙辰','印重財輕兼露傷食',['wealth','output']],
 ['resource',3748,'合煞留官例','辛亥 庚子 甲辰 乙亥','合煞留官',['officer']],
 ['resource',3748,'官煞有制例','壬子 癸卯 丙子 己亥','官煞有制',['officer']],
 ['officer',3744,'薛相公','甲申 壬申 乙巳 戊寅','財印並透',['wealth','resource']],
 ['officer',3744,'無名','壬戌 丁未 戊申 乙卯','財印並透',['wealth','resource']],
 ['officer',3744,'金狀元','乙卯 丁亥 丁未 庚戌','財印並用',['wealth','resource']],
 ['officer',3744,'宣參國','己卯 辛未 壬寅 辛亥','遇傷佩印',['resource']],
 ['officer',3744,'范太傅','丁丑 壬寅 己巳 丙寅','官格透傷用印',['resource']],
 ['blade',3756,'無名','己酉 丙子 壬寅 丙午','官透有力',['officer']],
 ['blade',3756,'無名','辛丑 甲午 丙申 壬辰','透煞根深',['officer']],
 ['blade',3756,'穆同知','甲午 癸酉 庚寅 戊寅','印護',['officer','resource']],
 ['blade',3756,'無名','丙戌 丁酉 庚申 壬午','取清',['officer']],
 // Held out: rules were revised on the cases above; these two chapters were read only afterwards.
 ['wealth',3746,'葛參政','壬申 壬子 戊午 乙卯','財旺生官',['officer'],'holdout'],
 ['wealth',3746,'楊侍郎','壬寅 壬寅 庚辰 辛巳','財用食生',['output'],'holdout'],
 ['wealth',3746,'曾參政','乙未 甲申 丙申 庚寅','財格佩印',['resource'],'holdout'],
 ['wealth',3746,'吳榜眼','庚戌 戊子 戊子 丙辰','有用食而兼用印',['output','resource'],'holdout'],
 ['wealth',3746,'平江伯','壬辰 乙巳 癸巳 辛酉','有用食而兼用印',['output','resource'],'holdout'],
 ['wealth',3746,'汪學士','甲子 辛未 辛酉 壬辰','財用傷官',['output'],'holdout'],
 ['wealth',3746,'趙侍郎','乙丑 丁亥 己亥 乙亥','財用煞印',['officer','resource'],'holdout'],
 ['wealth',3746,'林尚書','丙寅 癸巳 癸未 壬戌','單透財而亦貴',['wealth'],'holdout'],
 ['wealth',3746,'王太僕','丙辰 癸巳 壬戌 壬寅','單透財而亦貴',['wealth'],'holdout'],
 ['wealth',3746,'無名','丙辰 丙申 丙午 壬辰','劫刃太重棄財就煞',['officer'],'holdout'],
 ['peer',3758,'金丞相','庚戌 戊子 癸酉 癸亥','祿格用官',['officer'],'holdout'],
 ['peer',3758,'李知府','丁酉 丙午 丁巳 壬寅','祿格用官',['officer'],'holdout'],
 ['peer',3758,'王少師','庚午 戊子 癸卯 丁巳','祿格用官',['officer'],'holdout'],
 ['peer',3758,'張都統','甲子 丙子 癸丑 丙辰','祿劫用財',['wealth'],'holdout'],
 ['peer',3758,'無名','己未 己巳 丁未 辛丑','化劫為財',['wealth'],'holdout'],
 ['peer',3758,'婁參政','丁巳 壬子 癸卯 己未','祿劫用煞',['officer'],'holdout'],
 ['peer',3758,'袁內閣','戊辰 癸亥 壬午 丙午','用煞帶財',['officer','wealth'],'holdout'],
 ['peer',3758,'張狀元','甲子 丙寅 甲子 丙寅','用傷食',['output'],'holdout'],
 ['peer',3758,'張狀元二','癸卯 庚申 庚子 庚辰','用傷食',['output'],'holdout'],
 ['peer',3758,'一平章','辛丑 庚寅 甲辰 乙亥','合煞留官',['officer'],'holdout'],
 ['peer',3758,'一平章二','辛亥 庚寅 甲申 丙寅','制煞留官',['officer'],'holdout']
].map(([family,chapter,name,pillars,label,expect,split='development'])=>({family,source:ch(chapter),name,pillars:pillars.split(' ').map(ko),label,expect,split})));
// Cases left out: 去官留煞·去煞留官·混煞取清·合財存食·化印爲劫·裁損 state no single use.
export const EXCLUDED=Object.freeze(['岳統制','沈郎中','李參政','合財存食例','趙知府','賈平章','財印不宜相並例','毛狀元','李御史','高尚書','王總兵']);

export function findBirth(p){
 const [Y,M,D,Hh]=p;
 // The engine computes 1900-2100; a sexagenary year recurs three times in that span.
 for(let y=1900;y<=2099;y++){
  if(getSaju({y,m:6,d:15,hh:12,mm:30}).pillars.year.text!==Y)continue;
  for(const yy of [y,y+1])for(let m=1;m<=12;m++)for(let d=1;d<=31;d++){
   if(yy>2100)continue;
   let c;try{c=getSaju({y:yy,m,d,hh:12,mm:30});}catch{continue;}
   if(c.pillars.year.text!==Y||c.pillars.month.text!==M||c.pillars.day.text!==D)continue;
   // Civil 2b:30 lands at the branch centre after the 30-minute correction; 子 uses
   // 01:00 so the civil date's early-rat hour stays on the printed day.
   const b=BK.indexOf(Hh[1]),hh=b===0?1:2*b,mm=b===0?0:30;
   let h;try{h=getSaju({y:yy,m,d,hh,mm});}catch{continue;}
   if(h.pillars.hour?.text===Hh&&h.pillars.day.text===D)return {y:yy,m,d,hh,mm};
  }
 }
 return null;
}
export function runSourceCases(){
 return CASES.map(c=>{
  const birth=findBirth(c.pillars);
  if(!birth)return {...c,birth:null,status:'no-civil-input'};
  const e=analyzeComprehensiveChart({birth:{...birth,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,gender:'남',includeReadingEstimates:true}).modules.readingEstimates;
  const pat=e.useful.methods.pattern,bal=e.useful.methods.balance;
  return {...c,birth,status:'evaluated',engineFamily:e.preferredFamily,familyMatch:e.preferredFamily===c.family,band:e.strength.band,score:e.strength.score,
   patternGroup:pat.group,patternMatch:c.expect.includes(pat.group),balanceGroup:bal.group,balanceMatch:c.expect.includes(bal.group),
   leadingGroup:e.useful.leading?.group??null,leadingMatch:c.expect.includes(e.useful.leading?.group)};
 });
}
export function summarize(rows,split){
 const ev=rows.filter(r=>r.status==='evaluated'&&(!split||r.split===split)),n=ev.length,count=k=>ev.filter(r=>r[k]).length;
 const famOk=ev.filter(r=>r.familyMatch);
 return {cases:rows.filter(r=>!split||r.split===split).length,evaluated:n,familyMatch:famOk.length,patternMatch:count('patternMatch'),patternMatchWhenFamilyMatches:famOk.filter(r=>r.patternMatch).length,
  balanceMatch:count('balanceMatch'),leadingMatch:count('leadingMatch'),
  byFamily:Object.fromEntries([...new Set(ev.map(r=>r.family))].map(f=>{const x=ev.filter(r=>r.family===f);return [f,{n:x.length,family:x.filter(r=>r.familyMatch).length,pattern:x.filter(r=>r.patternMatch).length,balance:x.filter(r=>r.balanceMatch).length}];}))};
}
if(import.meta.url===`file://${process.argv[1]}`){
 const rows=runSourceCases();
 for(const r of rows)console.log([r.name,r.pillars.join(' '),r.label,r.expect.join('|'),r.engineFamily,r.band,r.score,'pat:'+r.patternGroup+(r.patternMatch?'✓':'✗'),r.split,'bal:'+r.balanceGroup+(r.balanceMatch?'✓':'✗')].join(' | '));
 console.log('READING_SOURCE_CASES '+JSON.stringify({development:summarize(rows,'development'),holdout:summarize(rows,'holdout')}));
}
