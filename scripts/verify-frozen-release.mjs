import {readFileSync} from 'node:fs';
import {inspectFrozenRelease} from './lib/frozen-release-receipts.mjs';
const args=process.argv.slice(2);
if(args.length!==3)throw Error('Usage: node scripts/verify-frozen-release.mjs <summary.json> <friends.log> <rent.log>');
function receipt(path,mode){
 const matches=readFileSync(path,'utf8').split(/\r?\n/).flatMap(line=>{
  try{const r=JSON.parse(line.trim());return r?.mode===mode&&r.status==='PASS'?[r]:[];}catch{return [];}
 });
 if(matches.length!==1)throw Error('Expected exactly one '+mode+' PASS receipt: '+path);
 return matches[0];
}
const result=inspectFrozenRelease(JSON.parse(readFileSync(args[0],'utf8')),{friends:receipt(args[1],'friends'),rent:receipt(args[2],'rent')});
console.log(JSON.stringify(result,null,2));
if(!result.passed)process.exitCode=1;
