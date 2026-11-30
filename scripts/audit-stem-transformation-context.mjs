import {readFileSync} from 'node:fs';
import {auditStemTransformationContexts} from './lib/stem-transformation-context-audit.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../test/fixtures/'+n,import.meta.url),'utf8'));
const r=auditStemTransformationContexts(read('transformation-source-v1.json'),read('transformation-source-v2.json'));
console.log(JSON.stringify(r,null,2));if(!r.passed)process.exitCode=1;
