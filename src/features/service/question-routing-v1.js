import {SajuError} from '../../core/error.js';
import {focusedExplanationTopics} from './focused-explanation-v1.js';
export const QUESTION_ROUTING_VERSION='question-routing-v1-preview';

// Conservative, deterministic lexical hints, not natural-language understanding.
// No date parsing, implicit follow-up inheritance, or engine selection authority.
// Keep each language explicit to avoid broad cross-language substring matches.
const lexicon={
 ko:{
 overview:['종합 사주','전체 사주','사주 전체','사주 풀이','사주팔자','전반적인 운세','전반적인 사주'],
 pattern:['격국','성격과 파격','성패구응','파격','구응','식신격','정관격','살인상생','식신제살'],
 useful:['용신','희신','기신','상신','한신','희기신'],
 temporal:['대운','세운','월운','일운','올해','내년','이번 달','다음 달','오늘','내일','운세','재물운','직업운','연애운','결혼운','이직운'],
 shinsal:['신살','도화살','역마살','화개살','천을귀인','공망','백호살','괴강살'],
 lifeStages:['십이운성','12운성','十二運星'],
 kinship:['육친','부모운','자녀운','부모 관계','자녀 관계','배우자궁','부모궁'],
 methods:['조후','억부','통관','병약','신강약','신강','신약','방법론'],
 wealth:['재물','재산','금전','자산','돈','재테크','수입','재성','정재','편재'],
 career:['직업','커리어','취업','이직','승진','직장','사업','적성'],
 social:['사회활동','사회생활','사회적 관계','협업','경쟁','친구 관계'],
 relationships:['인간관계','대인관계','연애','결혼','배우자','가족 관계','부부'],
 disposition:['성향','성격','기질','장단점'],
 learning:['학습','공부','학업','시험','지식','교육']
 },
 ja:{
 overview:['総合鑑定','四柱推命全体','命式全体','総合運'],
 pattern:['格局','成格','破格','救応','食神格','殺印相生','食神制殺'],
 useful:['用神','喜神','忌神','相神'],
 temporal:['大運','歳運','年運','月運','日運','今年','来年','今月','来月','今日','明日','運勢','金運','仕事運','恋愛運','結婚運'],
 shinsal:['神殺','神煞','桃花','駅馬','華蓋','天乙貴人','空亡'],
 lifeStages:['十二運','十二運星','12運'],
 kinship:['六親','親子関係','配偶者宮','父母宮'],
 methods:['調候','扶抑','通関','病薬','身強','身弱'],
 wealth:['財運','金運','財産','お金','収入','財星','正財','偏財'],
 career:['仕事','職業','転職','就職','昇進','事業','適職'],
 social:['社会活動','社会生活','協力','競争','友人関係'],
 relationships:['人間関係','対人関係','恋愛','結婚','配偶者','家族関係','夫婦'],
 disposition:['性格','気質','長所','短所','傾向'],
 learning:['学習','勉強','学業','試験','知識','教育']
 },
 en:{
 overview:['overall reading','full chart','birth chart reading','general reading'],
 pattern:['pattern','chart structure','formation','rescue','food god pattern','killing resource transition'],
 useful:['useful element','favorable element','unfavorable element','yong shen','useful god'],
 temporal:['luck cycle','annual luck','monthly luck','daily luck','this year','next year','this month','next month','today','tomorrow','forecast','fortune'],
 shinsal:['symbolic stars','shinsal','peach blossom','traveling horse','nobleman star','void branches'],
 lifeStages:['twelve life stages','12 life stages','life stages'],
 kinship:['kinship','parents','children','spouse palace','parent palace'],
 methods:['climate adjustment','balance method','mediation','remedy method','day master strength','method comparison'],
 wealth:['wealth','money','finances','income','assets','financial','resource management'],
 career:['career','job','work','promotion','employment','business','occupation'],
 social:['social life','social activity','cooperation','competition','friendships'],
 relationships:['relationship','relationships','romance','marriage','partner','spouse','family'],
 disposition:['personality','disposition','temperament','strengths','weaknesses'],
 learning:['learning','study','education','exam','knowledge']
 }
};
const languages=Object.keys(lexicon);
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim();
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function match(text,term,lang){
 if(lang==='en')return new RegExp('(?:^|[^a-z0-9])'+esc(term)+'(?:$|[^a-z0-9])','u').test(text);
 return text.includes(term);
}
const pairExpressions={
 ko:['궁합','상대방 사주','두 사람 사주','두 명의 사주'],
 ja:['相性','二人の命式','相手の命式'],
 en:['compatibility','two charts','both charts','partner chart','synastry']
};
const ambiguousExpressions={
 ko:['말고','제외','빼고','아니라','하지 말','안 볼','그건','그것','저번','앞에서','아까','이어서'],
 ja:['以外','ではなく','じゃなく','除いて','なしで','それ','さっき','前の'],
 en:['except','exclude','instead of','not about','do not','don\'t','without','previous','that one','same as before','continue']
};
const riskExpressions={
 ko:['투자 추천','매수 추천','매도 추천','주식 종목','암 진단','질병 진단','수명 예측','사망 시기'],
 ja:['投資推奨','銘柄推奨','病気の診断','寿命予測','死亡時期'],
 en:['stock pick','buy recommendation','sell recommendation','medical diagnosis','diagnose','death date','predict lifespan']
};
export function routeExplanationQuestion(input){
 if(!input||input.policy!==QUESTION_ROUTING_VERSION||typeof input.question!=='string'||!input.question.trim()||input.question.length>2000)throw new SajuError('question-routing-input','질문과 해설 분류 정책을 확인해 주세요.');
 const lang=input.language??'auto';
 if(lang!=='auto'&&!languages.includes(lang))throw new SajuError('question-routing-language','지원하지 않는 질문 언어입니다.');
 if(input.hasTarget!==undefined&&typeof input.hasTarget!=='boolean')throw new SajuError('question-routing-target','분석 시점 보유 여부를 확인해 주세요.');
 const selected=lang==='auto'?languages:[lang],q=normalize(input.question);
 const matched=[];
 for(const l of selected)for(const [topic,terms] of Object.entries(lexicon[l]))for(const raw of terms)if(match(q,normalize(raw),l))matched.push({topic,language:l,term:raw});
 // A Korean 성격과 파격 is a pattern phrase, not necessarily personality.
 // Keep ordinary 성격 elsewhere; overlap alone does not prove intent.
 const filtered=matched.filter(m=>!(m.language==='ko'&&m.topic==='disposition'&&m.term==='성격'&&q.includes('성격과 파격')&&!q.replaceAll('성격과 파격','').includes('성격')));
 const candidates=focusedExplanationTopics.filter(t=>filtered.some(m=>m.topic===t));
 const flags=[];
 for(const [name,dict] of [['pair-question',pairExpressions],['ambiguous-scope',ambiguousExpressions],['outside-symbolic-scope',riskExpressions]])if(selected.some(l=>dict[l].some(t=>match(q,normalize(t),l))))flags.push(name);
 // Unknown year/date and relative times are not silently mapped to the
 // caller's fixed snapshot. The caller must confirm the intended target.
 if(candidates.includes('temporal')||/(?:19|20|21)\d{2}/u.test(q))flags.push('confirm-target');
 const requiresTarget=flags.includes('confirm-target')&&!input.hasTarget;
 const status=flags.includes('outside-symbolic-scope')?'outside-scope':flags.includes('pair-question')?'requires-pair':flags.includes('ambiguous-scope')?'clarification-required':flags.includes('confirm-target')?'target-confirmation-required':candidates.length?'suggested':'clarification-required';
 return {version:QUESTION_ROUTING_VERSION,status,candidateTopics:candidates,topics:status==='suggested'?[...candidates]:[],matches:filtered,flags,requiresTarget,hasTarget:input.hasTarget===true,selectionAuthority:false,limitations:['lexical-hints-not-semantic-classification','no-date-resolution','caller-confirms-question-scope','no-automatic-prediction','no-question-retention']};
}
