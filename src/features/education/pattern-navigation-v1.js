// Read-only navigation over existing doctrinal descriptions and textual motifs.
// Motif IDs are not mechanism witness IDs. No chart is evaluated here.
import {describePatternFamily} from '../interpretation/pattern-knowledge-v1.js';
import {patternMotifs,patternFamily} from '../pattern/candidate-source.js';
import {describeTenGod} from '../interpretation/ten-god-knowledge-v1.js';
export const PATTERN_NAVIGATION_VERSION='pattern-navigation-v1-preview';
const gods=['비견','겁재','식신','상관','정재','편재','정관','편관','정인','편인'];
export function getPatternKnowledgeNavigation(family){
 const knowledge=describePatternFamily(family);
 if(!knowledge)return null;
 const motifs=patternMotifs(family).map(m=>({...m,actualEffect:null}));
 return {version:PATTERN_NAVIGATION_VERSION,knowledge,conceptId:'pattern:'+family,
  anchorTenGods:gods.filter(g=>patternFamily(g)===family).map(g=>({tenGod:g,conceptId:'ten-god:'+g,knowledge:describeTenGod(g)})),
  motifCoverage:motifs.length?'textual-review-motifs':'not-in-motif-catalog',
  motifs,scope:'editorial-navigation',selectionAuthority:false,empiricallyValidated:false,
  limitations:['anchor-family-not-formation-confirmation','motifs-not-sufficient-conditions','motif-ids-not-witness-ids','empty-motifs-not-absence-of-rules','source-text-not-independently-reverified']};
}
