import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {compareOrdinaryAndTransformation} from '../scripts/lib/ordinary-transformation-comparison.mjs';
import {analyzeMultiaxisStrengthV4} from '../src/features/strength/season-robustness.js';
import {analyzePatternOutcomeV10} from '../src/features/pattern/outcome-review-v10.js';
import {analyzeUsefulElementSynthesis} from '../src/features/useful-element/synthesis.js';
test('ordinary baseline is identical to fixed chart-only policies and never consumes overlay',()=>{
 const saju=chartFromText(['갑자','기축','갑진','병오']),birthBasis='verified-chart',args={saju,birthBasis};
 const r=compareOrdinaryAndTransformation(args);
 assert.deepEqual(r.ordinary.strength,analyzeMultiaxisStrengthV4({...args,policy:'strength-multiaxis-v4'}));
 assert.deepEqual(r.ordinary.pattern,analyzePatternOutcomeV10({...args,policy:'pattern-outcome-decision-v10'}));
 assert.deepEqual(r.ordinary.usefulElement,analyzeUsefulElementSynthesis({...args,policy:'useful-element-synthesis-v1'}));
 assert.equal(r.overlayPolicyRecomputed,false);assert.equal(r.selectionAuthority,false);
});
test('provisional baseline does not gain authority through research scenarios',()=>{
 const r=compareOrdinaryAndTransformation({saju:chartFromText(['갑자','기축','갑진','병오']),birthBasis:'provisional-chart'});
 assert.equal(r.ordinary.strength.direction,null);assert.equal(r.ordinary.usefulElement.usefulElement,null);assert.equal(r.selectionAuthority,false);
});
