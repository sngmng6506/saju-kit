import {listNamedPatterns} from './named-pattern-catalog-v1.js';
import {listSeasonalStemPatterns} from './seasonal-stem-patterns-v1.js';
import {listWholeChartPatterns} from './whole-chart-patterns-v1.js';
import {listFunctionalPatterns} from './functional-patterns-v1.js';
export const PATTERN_LITERATURE_VERSION='pattern-literature-v1-preview';
const sources={
 dt:{work:'적천수',type:'classical-text',edition:'위키문헌 적천수집요 전자본',url:'https://zh.wikisource.org/zh-hant/滴天髓'},
 sm:{work:'삼명통회',type:'classical-text',edition:'위키문헌 권6 전자본',url:'https://zh.wikisource.org/zh-hant/三命通會/卷六'},
 sm4:{work:'삼명통회',type:'classical-text',edition:'사고전서본 권6 전자본',url:'https://zh.wikisource.org/zh-hant/三命通會_(四庫全書本)/卷06'},
 qt:{work:'궁통보감',type:'classical-text',edition:'위키문헌 전자본',url:'https://zh.wikisource.org/zh-hant/窮通寶鑑'},
 qy:{work:'궁통보감',type:'classical-text',edition:'관상 전자 대조본',url:'https://baziziwei.com/zh-hant/classics/qiongtong/yi-zi'},
 qwu:{work:'궁통보감',type:'classical-text',edition:'관상 전자 대조본',url:'https://baziziwei.com/zh-hant/classics/qiongtong/wu-wu'},
 ml:{work:'명리약언',type:'classical-text',edition:'현학원문 전자본',url:'https://dclef.com/xuanxuedocs/命理约言/000命理约言.html'},
 zp:{work:'자평진전',type:'classical-text',edition:'동리서재 비본 전자본',url:'https://www.donglishuzhai.net/chapter/3722.html'},
 zuse:{work:'자평진전',type:'classical-text',edition:'동리서재 비본 전자본',url:'https://donglishuzhai.net/chapter/3721.html'},
 zk:{work:'자평진전',type:'classical-text',edition:'동리서재 비본 전자본',url:'https://donglishuzhai.net/chapter/3752.html'},
 modern:{work:'子峰院 和珞 鑑定例 No72',type:'modern-convention',edition:'2019-05-13 게시글',url:'https://sihoin-waraku.hateblo.jp/entry/2019/05/13/143309'}
};
// Each review is a selective passage reading, not a complete source audit.
// name: exact attested wording, source-context only, or modern label.
const reviews={};
function add(id,source,locator,nameStatus,stance,summary,limits,excerpt=null,translation=null,notes=[]){
 if(reviews[id])throw Error('duplicate literature review '+id);
 if((excerpt===null)!==(translation===null))throw Error('unpaired excerpt');
 reviews[id]={source:{...sources[source],locator},nameStatus,stance,summary,limits,excerpt,translation,notes};
}
add('gang-hwi-sang-yeong','modern','江睴相映','modern-attested','conditional','병화와 임수의 물상적 상호 조명을 설명하지만 사례에서 단순 조합만으로 긍정 평가하지 않는다.',['고서의 직접 명칭 미확인','실제 세력과 조후 미확정'],null,null,[{kind:'related-classical-context',source:{...sources.dt,locator:'丙火・壬水'},summary:'병화와 수의 관계 및 임수의 병화 제어를 설명하지만 강휘상영이라는 이름을 증명하지 않는다.'}]);
add('deung-ra-gye-gap','dt','乙木','attested-variant','conditional-positive','을목이 갑목과 인목의 도움을 받는 모습을 큰 나무에 기대는 덩굴에 비유한다.',['갑목 하나만으로 충분하지 않음','인목과 계절 맥락'], '籐蘿繫甲，可春可秋','덩굴이 갑목에 기대면 봄과 가을 모두 가능하다.');
add('jia-fire','dt','甲木','context-only','conditional-positive','왕성한 갑목이 화를 얻어 펼쳐지는 설명과 과도한 화·수에 대한 조건이 있다.',['편집 명칭','갑목 왕쇠 미확정'],'脫胎要火','생장을 펼치는 데 불이 필요하다.');
add('bing-geng','dt','丙火','context-only','conditional-positive','병화가 경금을 단련하는 비유이며 신금과의 관계는 다르게 설명한다.',['편집 명칭','제련의 실제 작용 미확정'],'能煆庚金','경금을 단련할 수 있다.');
add('ding-yi','dt','丁火','context-only','descriptive','정화와 을목의 관계를 모자 관계 및 보호의 비유로 설명한다.',['편집 명칭','단순 을목 공급 모델과 동일하지 않음'],'抱乙而考','을목을 품어 보호한다.',[{kind:'textual-caution',summary:'전자본은 考로 표기하며 주석은 孝의 뜻으로 풀고 있다. 글자 차이를 교정하지 않고 보존한다.'}]);
add('geng-water','dt','庚金','context-only','conditional-positive','강건한 경금이 수를 만나 맑아지는 맥락이다.',['편집 명칭','수의 과다 및 금의 상태'],'得水而清','물을 얻어 맑아진다.');
add('geng-fire','dt','庚金','context-only','conditional-positive','경금이 화를 만나 날카로워지는 맥락이다.',['편집 명칭','화의 적정성과 토의 건습'],'得火而銳','불을 얻어 날카로워진다.');
add('xin-water','dt','辛金','context-only','conditional-positive','신금은 겹친 토를 꺼리고 수의 청윤함을 선호한다고 설명한다.',['편집 명칭','계절에 따른 다른 조건'],'畏土之疊，樂水之盈','겹친 흙을 꺼리고 넉넉한 물을 좋아한다.');
add('geum-baek-su-cheong','sm','金白水清','attested-name','conditional-positive','금수의 균형을 문장과 명예에 연결했으며 계절과 형충·화토의 방해를 명시한다.',['추가 일주·운 조건','형충파해와 실제 균형'], '金白水清','금은 희고 물은 맑다.');
add('mok-hwa-gyo-hwi','sm','木火交輝','attested-name','conditional-positive','목과 화가 함께 밝아지는 구성을 청귀의 상징으로 설명한다.',['금수의 손상','일주·시주·운 조건'], '木秀無火，則不成局','목이 빼어나도 화가 없으면 국을 이루지 못한다.',[{kind:'related-not-identical',source:{...sources.qt,locator:'三春甲木'},summary:'목화통명은 정월·이월 갑목의 별도 맥락에도 나타난다. 자동 동의어 처리 금지.'}]);
add('hwa-geum-ju-in','sm','火金鑄印','attested-name','conditional-positive','금과 화가 균형을 이루면 기물을 만드는 형상으로 보고 축지의 손상 가능성을 언급한다.',['균형과 축의 실제 작용']);
add('hwa-to-hyeop-jap','sm','火土夾雜','attested-name','conditional-caution','화와 토가 서로 가리지 않는 상태를 선호한다. 고서의 인물 비하 표현은 현재 사용자 평가에 사용하지 않는다.',['공존과 상호 차폐 구분']);
add('to-guk-yun-ha','sm','土局潤下','attested-name','mixed','수의 흐름에서 토가 제방으로 쓰일 수 있는 사례를 들어 일률적인 부정 판단을 경계한다.',['토의 세력과 운의 변화']);
add('jia-yin-bing-gui','qt','三春甲木・正月','context-only','conditional-positive','초봄 갑목의 남은 추위와 수분 조절을 설명한다.',['편집 명칭','병화 투출·계수 지장간의 다른 변형'],null,null,[{kind:'related-not-identical',source:{...sources.qt,locator:'三春甲木・正月'},summary:'한목향양(寒木向陽)은 계수의 지장간 존재와 병화 투출을 별도로 언급한다. 현재 양쪽 투출 화면과 동일하지 않다.'}]);
add('yi-spring-bing-gui','qt','三春乙木','context-only','conditional-positive','봄 을목에 병계의 조화를 고려하며 월별 우선순위가 달라진다.',['편집 명칭','합·극 및 월별 차이']);
add('han-gok-hoe-chun','qt','三冬乙木・十一月','attested-name','conditional-positive','겨울 을목에 병화가 드러나고 계수가 투출하지 않는 경우를 설명한다.',['해동의 실제 작용','판본 차이'], '寒谷回春','추운 골짜기에 봄이 돌아온다.',[{kind:'edition-variant',source:{...sources.qy,locator:'十一月乙木・異文校記'},summary:'대조 기록에 따르면 1937년 서락오 평주본은 해당 문단을 十二月로 표기한다. 현 탐지 정책은 十一月(子)을 사용한다.',alternateMonth:'축'}]);
add('cheon-hwa-ji-yun','qt','三春丙火','attested-name','conditional-positive','봄의 병화에 임수를 고려하고 월별로 경신금 또는 갑목을 보조로 검토한다.',['실제 수화 균형','월별 보조 조건'],'天和地潤','하늘이 조화롭고 땅이 윤택하다.');
add('bing-yin-ren-geng','qt','三春丙火・正月','context-only','conditional-positive','정월 병화의 임수 활용에 경금 보조를 검토하는 맥락이다.',['편집 명칭','경금의 실제 생수 및 다른 보조 변형']);
add('ding-winter-jia-geng','qt','三冬丁火','context-only','conditional-positive','겨울 정화에 갑목과 경금을 검토하고 기토가 갑목을 합하는 조건을 경계한다.',['편집 명칭','갑경의 역할과 기토 합의 실제 효과']);
add('gun-sin-gyeong-hoe','qwu','三夏戊土・五月','attested-name','conditional-positive','오월 무토에 임수와 갑목이 동시에 투출하는 구조를 명명한다.',['신금의 추가 조건','실제 소토와 윤택'],'君臣慶會','임금과 신하가 기쁘게 만난다.',[{kind:'homonym-distinct-rule',source:{...sources.sm4,locator:'君臣慶㑹'},summary:'삼명통회의 동명 구조는 같은 순 안에서 간지의 상하가 함께 합하는 경우이다. 무토 오월의 화면에 적용하지 않는다.'}]);
add('ji-mao-jia-gui','qt','三春己土・二月','context-only','conditional-positive','묘월 기토에 갑목으로 흙을 풀고 계수로 적시는 설명이다.',['편집 명칭','갑기합의 방해','병화와 다른 조건']);
add('geng-you-ding-jia','qt','三秋庚金・八月','context-only','conditional-positive','유월 경금에 정화와 갑목을 검토하면서 병화도 필요하다고 설명한다.',['편집 명칭','병화 조건 미구현','실제 제련']);
add('xin-wu-ren-ji','qt','三夏辛金・五月','context-only','conditional-positive','여름 신금의 보호를 위해 임수와 기토를 함께 고려하고 계수의 대안을 설명한다.',['편집 명칭','수토의 실제 상태와 화국 조건']);
add('ren-shen-wu-ding','qt','三秋壬水・七月','context-only','conditional-positive','신월 임수에 무토와 정화를 검토하며 무토의 뿌리 위치에 차이를 둔다.',['편집 명칭','진술의 무토와 신중 무토 구분','무계합']);
add('gui-xu-xin-jia','qt','三秋癸水・九月','context-only','conditional-positive','술월 계수에 신금의 공급과 갑목의 무토 제어를 검토한다.',['편집 명칭','비견 지원과 무토 실제 제어']);
add('su-nan-geum-on','qt','三秋癸水・八月','attested-name','conditional-positive','신금과 병화의 협력에 더해 떨어진 위치의 동시 투출 또는 병화 투출·신금 지장간 변형을 설명한다.',['격위 조건 미구현','지장간 변형 미구현'],'水暖金溫','물이 따뜻하고 금이 온화하다.');
add('gui-zi-bing-xin','qt','三冬癸水・十一月','context-only','conditional-positive','자월 계수에 병화의 해동과 신금의 공급을 함께 검토한다.',['편집 명칭','추가 수의 과다 조건과 실제 해동']);
add('cheon-won-il-gi','sm','一氣生成','attested-name','conditional','네 천간의 동일성을 설명하지만 지지의 생화와 극제를 함께 보아 일률적인 귀격 판단을 경계한다.',['실제 지지 기능'],'四干純一不雜','네 천간이 한 글자로 섞임이 없다.');
add('ji-mul-sang-dong','sm','一氣生成','context-only','conditional','네 지지의 동일성을 별도 형상으로 설명하며 천간에 따라 평가가 다르다.',['전자본 명칭의 글자 차이','단순 반복과 유효 구조 구분'],null,null,[{kind:'related-not-identical',summary:'전자본에 地物相之一 및 芝蘭並秀格·鳳凰支格 표현이 있다. 현 표시명은 정규화한 명칭으로 취급한다.'}]);
add('gan-ji-il-gi','sm','一氣生成','attested-variant','conditional','네 간지의 반복 사례를 들지만 각 간지의 평가가 다르다.',['고서 열거 범위와 일반 반복 화면의 차이']);
add('yang-gan-bul-jap','sm4','兩干不雜','attested-name','conditional','두 천간이 교대로 나타나는 예를 들며 조합별 평가 차이를 설명한다.',['엄격 교대는 구현 범위','문헌의 추가 변형 미확정']);
add('cheon-ji-deok-hap','sm4','天地德合','attested-name','conditional-positive','천간합과 지지합이 같은 두 주 사이에 존재하는 것을 설명하고 위치에 차등을 둔다.',['위치별 의미와 합의 실제 작용'],'干支俱合','천간과 지지가 모두 합한다.');
for(const [id,label] of [['sa-saeng','사생'],['sa-jeong','사정'],['sa-myo','사묘']])add(id,'sm','四位純全','attested-variant','mixed','네 지지의 '+label+' 완비를 별도로 논하며 인용 문헌별 긍정·부정 평가가 함께 있다.',['충과 실제 입격','역사적 신분·성별 평가를 사용자에게 적용하지 않음']);
add('yang-sin-seong-sang','ml','看兩神成象法','attested-name','conditional-positive','두 오행의 균정과 청명함을 요구하고 혼재 및 형충을 경계한다.',['4:4 표면 글자 수는 실제 세력과 다름','원문 예시 이외 조합 구분'],'两神成象','두 기운이 형상을 이룬다.');
for(const [id,label] of [['gok-jik','목'],['yeom-sang','화'],['ga-saek','토'],['jong-hyeok','금'],['yun-ha','수']])add(id,'ml','看一行得氣法','attested-name','conditional-positive',label+' 일간이 해당 방·국을 이루고 월령·시주 생왕·극파 조건을 만족하는지 검토한다.',['구조 탐지는 성격 확정 아님','토는 두세 고지의 별도 검토 허용','과도한 한쪽 기세에 대한 경계']);
add('food-generates-wealth','zp','論用神成敗救應','attested-name','conditional-positive','식신격의 성립 맥락에서 재성으로 연결되는 경우를 제시한다.',['월령 맥락','재생살 및 일간 감당'],'食神生財','식신이 재성을 생한다.');
add('food-controls-killing','zp','論用神成敗救應','attested-name','conditional-positive','신강한 칠살격의 제어 및 재격의 구응 맥락에서 식신의 제살을 다룬다.',['일간 강약','인성의 방해와 제어 균형'],'食神制煞','식신이 칠살을 제어한다.');
add('hurting-wears-resource','zp','論用神成敗救應','attested-name','conditional-positive','상관이 왕하고 인성이 뿌리를 가진 경우의 성립을 설명한다.',['상관 왕쇠·인성 통근','상관이 약하고 일간이 강한 반대 조건'],'傷官佩印','상관에 인성을 배합한다.');
add('killing-generates-resource','zuse','論用神','attested-name','mixed','살인상생과 식신제살의 인성 방해를 구분해야 한다고 지적한다.',['월령별 의미','인성 보호 및 식신제살 경합']);
add('officer-generates-resource','zuse','論用神','context-only','conditional-positive','정관에 인성이 배합된 경우와 인격의 관 활용을 같은 것으로 보지 않는다.',['표시명과 원문 표현 구분','월령과 기능 방향']);
add('wealth-generates-officer','zp','論用神成敗救應','context-only','conditional-positive','재성이 관성을 생하는 성립 맥락과 정관의 손상 조건을 함께 설명한다.',['재관 실제 세력','격국에 따른 의미']);
add('hurting-generates-wealth','zp','論用神成敗救應','attested-name','conditional-positive','상관격의 재성 활용과 재성의 합 및 생살 방해를 설명한다.',['일간 감당','재성 합과 생살'],'傷官生財','상관이 재성을 생한다.');
add('hurting-controls-officer','zp','論用神成敗救應','context-only','mixed','금수상관의 예외와 일반적인 극관의 방해를 구분한다.',['예외와 구응의 실제 성립']);
add('owl-controls-food','zuse','論用神','attested-name','mixed','편인이 식신을 만나는 것을 무조건 탈식으로 보는 해석을 경계한다.',['식신격과 편인격 맥락'],'梟神奪食','효신이 식신의 기능을 빼앗는다.');
add('peer-controls-wealth','zp','論用神成敗救應','context-only','conditional-caution','재성이 약하고 비겁이 무거운 경우를 방해로 보며 식상·관성 구응을 설명한다.',['편집·관례 명칭','상대 세력과 구응']);
add('wealth-controls-resource','zp','論用神成敗救應','context-only','mixed','약한 인성을 재성이 손상하는 경우와 과중한 인성을 조절하는 경우를 구분한다.',['인성의 필요성과 실제 과중 여부']);
add('wealth-generates-killing','zp','論用神成敗救應','context-only','mixed','제어되지 않은 칠살에 재성이 더해지는 것을 파격 조건으로 검토한다.',['제어 상태와 감당','편관론의 별도 구응']);
add('wealth-protects-food','zp','論用神成敗救應','context-only','conditional-positive','식신이 효신을 만나면 재성을 통해 식신을 보호하는 구응을 검토한다.',['정확한 작용 참여자','효과와 보호의 확정 불가'],'生財以護食','재성을 생하여 식신을 보호한다.');
add('wealth-supplies-insufficient-killing','zk','論偏官','context-only','mixed','주승상 사례에서 재성이 식상을 방해하는 인성을 제어하고 부족한 칠살도 생하는 맥락을 설명한다.',['원문에 財滋弱煞라는 직접 명칭을 확인하지 않음','실제 칠살 부족과 식상 회복'],'生不足之煞','부족한 칠살을 생한다.');
const groups=[['named',listNamedPatterns],['seasonal',listSeasonalStemPatterns],['whole-chart',listWholeChartPatterns],['functional',listFunctionalPatterns]];
function catalog(){
 const rows=groups.flatMap(([family,list])=>list().map(r=>({id:r.id,family,name:r.name,hanja:r.hanja,legacyNotation:r.notation,legacySource:r.source,legacyMeaning:r.traditionalMeaning,imagery:r.imagery??null})));
 if(new Set(rows.map(r=>r.id)).size!==rows.length||Object.keys(reviews).length!==rows.length||rows.some(r=>!reviews[r.id]))throw Error('literature catalog coverage mismatch');
 return rows.map(r=>{
  const review=reviews[r.id];
  return {...r,review:{...review,scope:'selective-electronic-passage-review',reviewedOn:'2026-12-08',fullRuleVerified:false,editionCollationComplete:false,translationKind:review.excerpt===null?null:'editorial-korean-gloss',historicalEvaluationOnly:true},display:{nameAttribution:review.nameStatus,mayAttributeNameToClassicalText:review.source.type==='classical-text'&&review.nameStatus==='attested-name',mayQuoteExcerpt:review.excerpt!==null,mayClaimFormation:false,mayClaimPersonalOutcome:false},actualOutcome:null};
 });
}
export function listPatternLiterature(){return structuredClone(catalog());}
export function getPatternLiterature(id){return structuredClone(catalog().find(r=>r.id===id)??null);}
