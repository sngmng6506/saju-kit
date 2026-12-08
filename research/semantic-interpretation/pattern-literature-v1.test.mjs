import test from 'node:test';
import assert from 'node:assert/strict';
import {listPatternLiterature,getPatternLiterature,PATTERN_LITERATURE_VERSION,listNamedPatterns,listSeasonalStemPatterns,listWholeChartPatterns,listFunctionalPatterns} from 'saju-kit/service';
test('exactly one literature review for every existing pattern',()=>{
 const rows=listPatternLiterature(),native=[...listNamedPatterns(),...listSeasonalStemPatterns(),...listWholeChartPatterns(),...listFunctionalPatterns()];
 assert.equal(PATTERN_LITERATURE_VERSION,'pattern-literature-v1-preview');assert.equal(rows.length,55);
 assert.equal(new Set(rows.map(r=>r.id)).size,55);assert.deepEqual(rows.map(r=>r.id).sort(),native.map(r=>r.id).sort());
 for(const x of rows){
 const n=native.find(r=>r.id===x.id);assert.equal(x.legacyNotation,n.notation);assert.deepEqual(x.legacySource,n.source);
 assert.deepEqual(getPatternLiterature(x.id),x);assert.ok(x.review.source.url.startsWith('https://'));assert.ok(x.review.source.locator);assert.ok(x.review.limits.length);
 assert.equal(x.review.fullRuleVerified,false);assert.equal(x.review.editionCollationComplete,false);
 assert.equal(x.review.excerpt===null,x.review.translation===null);assert.equal(x.display.mayQuoteExcerpt,x.review.excerpt!==null);
 assert.equal(x.display.mayAttributeNameToClassicalText,x.review.source.type==='classical-text'&&x.review.nameStatus==='attested-name');
 assert.equal(x.display.mayClaimFormation,false);assert.equal(x.display.mayClaimPersonalOutcome,false);assert.equal(x.actualOutcome,null);
 }
 const counts={rows:rows.length,excerpts:rows.filter(r=>r.review.excerpt!==null).length,attestedNames:rows.filter(r=>r.display.mayAttributeNameToClassicalText).length,notes:rows.reduce((n,r)=>n+r.review.notes.length,0)};
 console.log('V40_LITERATURE '+JSON.stringify(counts));
});
test('separate modern convention, editorial label, variant and homonym',()=>{
 const gang=getPatternLiterature('gang-hwi-sang-yeong');assert.equal(gang.review.nameStatus,'modern-attested');assert.equal(gang.display.mayAttributeNameToClassicalText,false);
 assert.equal(getPatternLiterature('jia-fire').display.mayAttributeNameToClassicalText,false);
 const han=getPatternLiterature('han-gok-hoe-chun');assert.equal(han.review.notes.find(n=>n.kind==='edition-variant').alternateMonth,'축');
 const gun=getPatternLiterature('gun-sin-gyeong-hoe');assert.equal(gun.review.notes.find(n=>n.kind==='homonym-distinct-rule').source.work,'삼명통회');
 assert.equal(getPatternLiterature('mok-hwa-gyo-hwi').review.notes[0].kind,'related-not-identical');
 assert.equal(getPatternLiterature('wealth-supplies-insufficient-killing').display.mayAttributeNameToClassicalText,false);
 assert.equal(getPatternLiterature('missing'),null);
 const a=listPatternLiterature();a[0].review.notes.length=0;assert.ok(listPatternLiterature()[0].review.notes.length);
});
