import {readFileSync} from 'node:fs';
import {auditSourceChallenge} from './lib/transformation-source-challenge.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../test/fixtures/'+n,import.meta.url),'utf8'));
const data=read('transformation-source-challenge-v1.json'),prior=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
console.log(JSON.stringify(auditSourceChallenge(data,prior),null,2));
