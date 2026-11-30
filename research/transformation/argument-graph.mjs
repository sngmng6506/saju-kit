// Research-only structural contract. No classical or decision authority.
const kinds = new Set(['candidate','formation','threat','rescue','residual','maintenance','special-pattern']);
const allowed = {
  candidate: [], formation: ['candidate'], threat: ['candidate','formation'],
  rescue: ['threat'], residual: ['threat','rescue'],
  maintenance: ['formation','residual'], 'special-pattern': ['maintenance','formation']
};
const required = {
  candidate: [], formation: ['candidate'], threat: ['candidate'],
  rescue: ['threat'], residual: ['threat'], maintenance: ['formation'],
  'special-pattern': ['formation','maintenance']
};
const validId = x => typeof x === 'string' && x.trim().length > 0;
const unique = xs => new Set(xs).size === xs.length;
const fail = m => { throw new TypeError('transformation-contract: '+m); };
export function evaluateTransformationGraph({policy, propositions, evidence, coverage = []} = {}) {
  if (!validId(policy) || !Array.isArray(propositions) || !Array.isArray(evidence)) fail('invalid input');
  if (!Array.isArray(coverage)) fail('invalid coverage');
  const covered = new Map();
  for (const c of coverage) {
    if (!c || !validId(c.candidateId) || covered.has(c.candidateId) ||
        !Array.isArray(c.threatIds) || !c.threatIds.every(validId) || !unique(c.threatIds) ||
        typeof c.complete !== 'boolean' || !validId(c.basis)) fail('invalid coverage record');
    covered.set(c.candidateId,c);
  }
  const nodes = new Map(), observations = new Map(), results = new Map();
  for (const e of evidence) {
    if (!e || ![e.id,e.source,e.observation,e.candidateId].every(validId) || observations.has(e.id)) fail('invalid evidence');
    observations.set(e.id,e);
  }
  for (const p of propositions) {
    if (!p || ![p.id,p.candidateId].every(validId) || !kinds.has(p.kind) || nodes.has(p.id) ||
        !Array.isArray(p.dependencies) || !unique(p.dependencies) ||
        !Array.isArray(p.support) || !Array.isArray(p.opposition) ||
        ![...p.dependencies,...p.support,...p.opposition].every(validId)) fail('invalid proposition');
    nodes.set(p.id,p);
  }
  const candidates = new Map();
  for (const p of nodes.values()) if (p.kind === 'candidate') {
    if (candidates.has(p.candidateId)) fail('duplicate candidate');
    candidates.set(p.candidateId,p.id);
  }
  for (const p of nodes.values()) {
    if (!candidates.has(p.candidateId)) fail('unknown candidate');
    const deps = p.dependencies.map(id => {
      const d = nodes.get(id);
      if (!d || d.candidateId !== p.candidateId || !allowed[p.kind].includes(d.kind)) fail('invalid dependency');
      return d;
    });
    if (required[p.kind].some(k => !deps.some(d => d.kind === k))) fail('missing dependency');
    if (['rescue','residual'].includes(p.kind) && deps.filter(d=>d.kind==='threat').length!==1) fail('exactly one threat required');
    if (p.kind==='residual') {
      const threat=deps.find(d=>d.kind==='threat');
      if (deps.some(d=>d.kind==='rescue'&&!d.dependencies.includes(threat.id))) fail('rescue bound to another threat');
    }
    if (p.kind==='maintenance') {
      const threats=[...nodes.values()].filter(d=>d.candidateId===p.candidateId&&d.kind==='threat');
      if (threats.some(t=>!deps.some(d=>d.kind==='residual'&&d.dependencies.includes(t.id)))) fail('unassessed threat');
    }
    for (const id of [...p.support,...p.opposition]) {
      if (observations.get(id)?.candidateId!==p.candidateId) fail('invalid evidence reference');
    }
  }
  for (const c of covered.values()) {
    if (!candidates.has(c.candidateId)) fail('unknown coverage candidate');
    const actual=[...nodes.values()].filter(p=>p.candidateId===c.candidateId&&p.kind==='threat').map(p=>p.id);
    if (actual.length!==c.threatIds.length || actual.some(id=>!c.threatIds.includes(id))) fail('coverage threat mismatch');
  }
  function visit(p) {
    if(results.has(p.id)) return results.get(p.id);
    const deps=p.dependencies.map(id=>visit(nodes.get(id)));
    const refs=ids=>[...new Set(ids.map(id=>JSON.stringify([observations.get(id).source,observations.get(id).observation])))].sort();
    const support=refs(p.support), opposition=refs(p.opposition);
    // Residual is a proposition of sufficient clearance, not of injury.
    // Its threat/rescue references bind scope; effectiveness needs its own evidence.
    const prerequisites=p.kind==='residual'?deps.filter(d=>!['threat','rescue'].includes(d.kind)):deps;
    const blocked=prerequisites.filter(d=>d.status!=='supported').map(d=>d.id);
    if(p.kind==='maintenance' && covered.get(p.candidateId)?.complete!==true) blocked.push('threat-coverage-unresolved');
    // Unknown or contested threats/rescues cannot silently yield clearance.
    if(p.kind==='residual' && deps.some(d=>d.kind==='threat'&&d.status!=='opposed') &&
       !deps.some(d=>d.kind==='rescue'&&d.status==='supported')) blocked.push('clearance-unresolved');
    if(p.kind==='residual' && deps.some(d=>d.kind==='threat'&&['unresolved','contested'].includes(d.status))) blocked.push('threat-unresolved');
    const status=support.length&&opposition.length?'contested':opposition.length?'opposed':
      support.length&&!blocked.length?'supported':'unresolved';
    const result={id:p.id,candidateId:p.candidateId,kind:p.kind,status,blocked,support,opposition};
    results.set(p.id,result); return result;
  }
  for(const p of nodes.values()) visit(p);
  return {policy,decisionAuthority:false,coverage:[...covered.values()].map(c=>({...c,threatIds:[...c.threatIds]})),propositions:[...results.values()].sort((a,b)=>a.id.localeCompare(b.id))};
}
