// Source-scoped editorial summaries, not universal formation rules.
export const NAMED_PATTERNS_VERSION='named-patterns-v1-preview';
const sources={
 sanming6:{type:'classical-text',work:'삼명통회',url:'https://zh.wikisource.org/wiki/三命通會/卷六'},
 ditian:{type:'classical-text',work:'적천수',url:'https://zh.wikisource.org/zh-hant/滴天髓'},
 modernGang:{type:'modern-convention',work:'子峰院 和珞 鑑定例 No72 (2019)',url:'https://sihoin-waraku.hateblo.jp/entry/2019/05/13/143309'}
};
const field=(id,kind,values,position)=>({id,kind,values,...(position?{position}:{})});
const stems=(id,values,position)=>field(id,'stem',values,position);
const elements=(id,values,position)=>field(id,'element',values,position);
const branch=(id,values,position)=>field(id,'branch',values,position);
const text=(id,values,position)=>field(id,'pillar',values,position);
const variant=(id,required,context=[],unresolved=[])=>({id,required,context,unresolved});
const entry=(id,name,hanja,category,source,locator,notation,imagery,traditionalMeaning,variants,aliases=[])=>({
 id,name,hanja,category,source:{...sources[source],locator},notation,aliases,imagery,traditionalMeaning,variants
});
const rows=[
 entry('gang-hwi-sang-yeong','강휘상영','江暉相映','stem-imagery','modernGang','江睴相映','modern-label',
 '햇빛이 물 위에 비치는 형상','병화와 임수의 조화를 시각적으로 설명하는 현대 관례. 실제 길흉은 명식 전체에 따라 달라진다.',
 [variant('visible-pair',[stems('sun',['병']),stems('river',['임'])],[stems('day-participant',['병','임'],'day'),stems('cloud-context',['계'])],['병화와 임수의 실제 작용력','수화의 균형과 방해 작용'])],['江睴相映']),
 entry('deung-ra-gye-gap','등라계갑','藤蘿繫甲','stem-imagery','ditian','乙木','classical-phrase',
 '덩굴이 큰 나무에 기대어 자라는 형상','을목이 갑목·인목의 도움을 받는 구조를 계절 조건과 함께 설명한다.',
 [variant('visible-jia',[stems('yi-day',['을'],'day'),stems('jia',['갑'])],[branch('yin-root-context',['인'])],['갑목·인목의 실제 지원','한습과 화의 조절'])],['등라반갑','藤蘿絆甲','籐蘿繫甲']),
 entry('jia-fire','갑목득화','甲木得火','stem-imagery','ditian','甲木','editorial-label',
 '큰 나무에서 불이 피어나 빛을 이루는 형상','왕성한 갑목이 화를 통해 펼쳐지는 모습을 설명하며 과열·수습을 함께 고려한다.',
 [variant('day-jia-fire',[stems('jia-day',['갑'],'day'),stems('fire',['병','정'])],[],['갑목의 왕쇠','화의 과다와 조후'])]),
 entry('bing-geng','병화단경','丙火煆庚','stem-imagery','ditian','丙火','editorial-label',
 '뜨거운 불로 단단한 쇠를 다루는 형상','병화가 경금을 단련할 수 있다는 천간 성정 설명이다.',
 [variant('day-bing-geng',[stems('bing-day',['병'],'day'),stems('geng',['경'])],[],['금화의 실제 세력과 제련 가능성'])]),
 entry('ding-yi','정화포을','丁火抱乙','stem-imagery','ditian','丁火','editorial-label',
 '목의 도움을 받아 이어지는 불빛','정화와 을목의 관계를 비유적으로 설명한다.',
 [variant('day-ding-yi',[stems('ding-day',['정'],'day'),stems('yi',['을'])],[],['을목의 지원과 정화의 실제 작용'])]),
 entry('geng-water','경금득수','庚金得水','stem-imagery','ditian','庚金','editorial-label',
 '금속을 물로 씻어 맑게 하는 형상','경금과 수의 관계를 청명함의 비유로 설명한다.',
 [variant('day-geng-water',[stems('geng-day',['경'],'day'),stems('water',['임','계'])],[],['금의 상태와 수의 적정성'])]),
 entry('geng-fire','경금득화','庚金得火','stem-imagery','ditian','庚金','editorial-label',
 '금속을 불로 단련해 날카롭게 만드는 형상','경금에 화가 작용하는 모습을 제련에 비유한다.',
 [variant('day-geng-fire',[stems('geng-day',['경'],'day'),stems('fire',['병','정'])],[],['금화의 적정성','조토·습토 맥락'])]),
 entry('xin-water','신금락수','辛金樂水','stem-imagery','ditian','辛金','editorial-label',
 '섬세한 금속이 물에 씻겨 빛나는 형상','신금의 수에 대한 선호를 설명하며 토의 중첩과 한난을 고려한다.',
 [variant('day-xin-water',[stems('xin-day',['신'],'day'),stems('water',['임','계'])],[],['토의 중첩','한난과 수의 실제 작용'])]),
 entry('geum-baek-su-cheong','금백수청','金白水清','element-formation','sanming6','金白水清','classical-heading',
 '맑은 물에 깨끗한 금속이 빛나는 형상','고서는 청명한 금수 구조를 문장·학업 및 명예와 관련된 긍정적 상징으로 설명했다.',
 [variant('autumn-gengshen-xinyou',[text('day',['경신','신유'],'day'),branch('autumn',['신','유','술'],'month'),branch('water-hour',['해','자'],'hour')],[],['형충파해의 영향','금수의 균형']),
 variant('autumn-winter-alternative',[text('day',['경진','경자','계사','계유','계축'],'day'),branch('season',['신','유','술','해','자','축'],'month'),elements('metal',['metal']),elements('water',['water'])],[elements('fire-context',['fire']),elements('earth-context',['earth'])],['화의 손상·토의 제어 여부','금수의 실제 균형'])]),
 entry('mok-hwa-gyo-hwi','목화교휘','木火交輝','element-formation','sanming6','木火交辉','classical-heading',
 '나무와 불이 서로 밝게 빛나는 형상','고서는 목화의 밝고 빼어난 조화를 긍정적으로 설명했다.',
 [variant('listed-day-spring-summer',[text('day',['갑술','갑오','갑인','병오','병인','병술'],'day'),branch('season',['인','묘','진','사','오','미'],'month'),elements('hour-wood-fire',['wood','fire'],'hour'),elements('wood',['wood']),elements('fire',['fire'])],[elements('metal-context',['metal']),elements('water-context',['water'])],['금수의 실제 방해 여부','목화의 빼어남과 균형','별도 예시 명식과 병진일 변형 미구현'])],['목화통명','木火通明']),
 entry('hwa-geum-ju-in','화금주인','火金鑄印','element-formation','sanming6','火金铸印','classical-heading',
 '불로 금속을 녹여 인장을 만드는 형상','고서는 금화가 균형을 이루어 기물을 만드는 비유를 제시한다.',
 [variant('fire-metal-presence',[elements('fire',['fire']),elements('metal',['metal'])],[branch('mold-damage-context',['축'])],['금화의 실제 균형','축지의 방해 작용'])]),
 entry('hwa-to-hyeop-jap','화토협잡','火土夾雜','element-formation','sanming6','火土夹杂','classical-heading',
 '불과 흙이 서로를 가리는 형상','고서는 화와 토가 서로 가리지 않는 상태를 선호했다. 현대 개인의 능력에 대한 평가로 사용하지 않는다.',
 [variant('fire-earth-presence',[elements('fire',['fire']),elements('earth',['earth'])],[],['화토의 실제 상호 차폐'])]),
 entry('to-guk-yun-ha','토국윤하','土局潤下','element-formation','sanming6','土局润下','classical-heading',
 '큰 물의 흐름 속에서 흙이 제방 또는 떠다니는 흙이 되는 형상','고서는 토의 세력에 따라 상반되는 해석이 가능하다고 설명했다.',
 [variant('listed-wu-water',[text('day',['무신','무자','무진'],'day'),branch('water-group-shen',['신']),branch('water-group-zi',['자']),branch('water-group-chen',['진'])],[stems('water-stem-context',['임','계'])],['수국의 실제 성립','토의 왕쇠와 제방 역할','다른 수왕 조건 미구현'])])
];
export function listNamedPatterns(){return structuredClone(rows);}
export function getNamedPattern(id){return structuredClone(rows.find(r=>r.id===id)??null);}
