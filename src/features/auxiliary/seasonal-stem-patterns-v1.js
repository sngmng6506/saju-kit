import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {projectNamedPatternCatalog} from './named-patterns-v1.js';
export const SEASONAL_STEM_PATTERNS_VERSION='seasonal-stem-patterns-v1-preview';
const stem=(s,position)=>({id:'stem-'+s+(position?'-'+position:''),kind:'stem',values:[s],...(position?{position}:{})});
const month=values=>({id:'source-month',kind:'branch',values,position:'month'});
const absent=s=>({...stem(s),id:'no-visible-'+s,expect:'absent'});
const source=(locator,url)=>({type:'classical-text',work:'궁통보감',locator,url});
const wikisource='https://zh.wikisource.org/zh-hant/窮通寶鑑';
const sajumania=n=>'https://sajumania.com/ebook/to01-01/to01-01-'+n+'.htm';
// Source-specific minimum visible screens, not full prescriptions.
// Day stem plus each additional stem represents a distinct required role.
function make(id,name,hanja,notation,day,months,partners,locator,url,imagery,traditionalMeaning,unresolved,context=[],negative=[]){
 return {id,name,hanja,notation,category:'stem-imagery',source:source(locator,url),aliases:[],imagery,traditionalMeaning,
 variants:[{id:'source-visible-screen',required:[stem(day,'day'),month(months),...partners.map(s=>stem(s)),...negative.map(absent)],context:context.map(s=>stem(s)),unresolved}]};
}
const rows=[
 make('jia-yin-bing-gui','초춘 갑목의 온윤','初春甲木丙癸','editorial-label','갑',['인'],['병','계'],'三春甲木・正月', 'https://baziziwei.com/zh-hant/classics/qiongtong/jia-yin',
 '초봄의 나무에 햇빛과 물이 더해지는 형상','초봄의 남은 추위와 건습을 함께 조절하는 문헌 맥락.',['병계의 실제 온윤 작용','목의 세력'],['경']),
 make('yi-spring-bing-gui','춘목향양','春木向陽','editorial-label','을',['인','묘','진'],['병','계'],'三春乙木',wikisource,
 '봄꽃에 햇살과 물이 함께 닿는 형상','봄의 을목에 햇빛과 수분을 함께 고려하는 설명.',['월별 세부 차이','과습과 과열'],['무']),
 make('han-gok-hoe-chun','한곡회춘','寒谷回春','classical-phrase','을',['자'],['병'],'三冬乙木・十一月',sajumania('03'),
 '추운 골짜기에 봄이 돌아오는 형상','겨울 을목이 병화로 따뜻해지는 것을 긍정적으로 설명한다.',['병화의 실제 해동 작용','판본의 월 차이: 일부 평주본은 十二月로 기재'],['무'],['계']),
 make('cheon-hwa-ji-yun','천화지윤','天和地潤','classical-phrase','병',['인','묘','진'],['임'],'三春丙火',sajumania('04'),
 '햇빛과 물이 함께 대지를 적시는 형상','봄의 병화에 임수가 조화를 돕는다는 문헌 설명.',['임수와 병화의 실제 균형','월별 보조 조건'],['무','갑','경']),
 make('bing-yin-ren-geng','초춘 병화의 수원','初春丙火壬庚','editorial-label','병',['인'],['임','경'],'三春丙火・正月',sajumania('04'),
 '햇빛 아래 물의 근원이 이어지는 형상','정월 병화에 임수를 우선하고 경금을 보조로 검토하는 별도 조건.',['경금의 생수 작용','무토의 방해'],['무']),
 make('ding-winter-jia-geng','경갑인정','庚甲引丁','editorial-label','정',['해','자','축'],['갑','경'],'三冬丁火',sajumania('05'),
 '나무를 다듬어 겨울의 불씨를 살리는 형상','겨울 정화에 갑목과 경금의 관계를 고려한다.',['갑목의 실제 공급','경금의 작용','기토의 갑목 합 제한'],['기']),
 make('gun-sin-gyeong-hoe','군신경회','君臣慶會','classical-phrase','무',['오'],['임','갑'],'三夏戊土・五月',sajumania('06'),
 '여름의 마른 흙에 물과 나무가 역할을 나누는 형상','오월 무토에서 임수와 갑목의 동시 투출을 군신경회라 이름 붙였다.',['임수의 윤택 작용','갑목의 실제 소토 작용'],['신','병']),
 make('ji-mao-jia-gui','춘전소윤','春田疏潤','editorial-label','기',['묘'],['갑','계'],'三春己土・二月',sajumania('07'),
 '봄 밭을 나무로 풀고 물로 적시는 형상','묘월 기토에 갑목과 계수의 역할을 설명한다.',['갑기합에 따른 작용 제한','계수의 실제 윤택'],['병']),
 make('geng-you-ding-jia','추금제련','秋金鍛鍊','editorial-label','경',['유'],['정','갑'],'三秋庚金・八月',wikisource,
 '날카로운 가을 금속을 불과 나무로 다루는 형상','유월 경금에 정화와 갑목을 함께 검토한다.',['병화 조건도 문헌에 명시되어 있어 이 3자 화면은 일부 조건만 구현','화의 실제 제련 작용'],['병']),
 make('xin-wu-ren-ji','하금윤양','夏金潤養','editorial-label','신',['오'],['임','기'],'三夏辛金・五月',wikisource,
 '여름의 섬세한 금속을 물과 촉촉한 흙으로 보호하는 형상','오월 신금에 기토와 임수를 함께 검토한다.',['화의 왕쇠','기토와 임수의 실제 보호 작용'],['무']),
 make('ren-shen-wu-ding','강수제방','江水堤防','editorial-label','임',['신'],['무','정'],'三秋壬水・七月','https://eatgodzi.net/classic/四柱八字/窮通寶鑑/論壬水',
 '큰 강을 제방으로 다스리고 제방을 보조하는 형상','신월 임수에 무토와 정화를 함께 검토한다.',['진술 무토와 신중 무토 구별','무계합','정화의 실제 보조 작용'],['계','갑']),
 make('gui-xu-xin-jia','계수통원','癸水通源','editorial-label','계',['술'],['신','갑'],'三秋癸水・九月',sajumania('11'),
 '막힌 물길에 근원을 보태고 흙을 풀어 주는 형상','술월 계수에 신금과 갑목을 함께 검토한다.',['무토의 실제 제어','비견의 갑목 지원'],['무']),
 make('su-nan-geum-on','수난금온','水暖金溫','classical-phrase','계',['유'],['신','병'],'三秋癸水・八月',sajumania('11'),
 '물과 금속이 서로 따뜻하게 조화를 이루는 형상','유월 계수에 신금과 병화를 함께 검토하는 명명된 표현.',['병신의 격위 조건과 합화 여부','금수와 화의 균형'],['무']),
 make('gui-zi-bing-xin','동수해동','冬水解凍','editorial-label','계',['자'],['병','신'],'三冬癸水・十一月',wikisource,
 '얼어붙은 물이 햇빛으로 녹고 금에서 근원을 얻는 형상','겨울 계수에 병화와 신금을 고려하는 문헌 맥락.',['해동 가능성','금수의 실제 생조'],['무'])
];
export function listSeasonalStemPatterns(){return structuredClone(rows);}
export function getSeasonalStemPattern(id){return structuredClone(rows.find(x=>x.id===id)??null);}
export function analyzeSeasonalStemPatterns(input){
 if(!input||input.policy!==SEASONAL_STEM_PATTERNS_VERSION||!input.birth||
 !['verified-chart','provisional-chart'].includes(input.birthBasis)||
 (input.includeNonMatches!==undefined&&typeof input.includeNonMatches!=='boolean'))
 throw new SajuError('seasonal-stem-pattern-input','계절 천간 조합 정책과 출생 근거를 확인해 주세요.');
 return projectSeasonalStemPatterns(getSaju(input.birth),input);
}
export function projectSeasonalStemPatterns(chart,input){
 return projectNamedPatternCatalog(chart,input,listSeasonalStemPatterns(),SEASONAL_STEM_PATTERNS_VERSION);
}
