// Signed evidence pairs, not probabilities or actual efficacy.
export const signedStates=Object.freeze(['supported','opposed','conflicting','unresolved']);
const positive=s=>s==='supported'||s==='conflicting';
const negative=s=>s==='opposed'||s==='conflicting';
const encode=(p,n)=>p?(n?'conflicting':'supported'):(n?'opposed':'unresolved');
function validate(xs){
 if(!Array.isArray(xs)||Array.from(xs).some(s=>!signedStates.includes(s)))throw TypeError('invalid signed states');
}
// Empty collections remain open: no vacuous evidence of a mechanism.
export function signedAll(xs){
 validate(xs);
 return xs.length?encode(xs.every(positive),xs.some(negative)):'unresolved';
}
export function signedAny(xs,{complete=false}={}){
 validate(xs);
 if(typeof complete!=='boolean')throw TypeError('invalid coverage');
 return xs.length?encode(xs.some(positive),complete&&xs.every(negative)):'unresolved';
}
