function transitLinks(frame, transit) {
  if (transit === 'annual') {
    return {
      status: frame.annual?.status ?? 'before-birth',
      links: frame.annual?.palaceLinks ?? [],
    };
  }
  return {
    status: frame.decadeStatus,
    links: frame.decade?.phases.flatMap(phase => phase.palaceLinks) ?? [],
  };
}

function contact(evidence, symbolKey) {
  if (!evidence) return null;
  return {
    transitSymbol: evidence[symbolKey],
    natalSymbol: evidence.natalSymbol,
    elementRelation: evidence.elementRelation,
    repeatedBranch: evidence.repeatedBranch ?? null,
  };
}

function addedSignals(previous, current) {
  // Native pair builders give each signal a canonical field and member order.
  const known = new Set(previous.map(signal => JSON.stringify(signal)));
  return current.filter(signal => !known.has(JSON.stringify(signal)));
}

function compareTransit(beforeFrame, afterFrame, transit) {
  const before = transitLinks(beforeFrame, transit);
  const after = transitLinks(afterFrame, transit);
  const base = {beforeStatus: before.status, afterStatus: after.status};
  if (!before.links.length || !after.links.length) {
    return {...base, status: 'unavailable', changes: []};
  }

  const symbolKey = transit + 'Symbol';
  const afterById = new Map(after.links.map(link => [link.palaceId, link]));
  const changes = [];
  for (const link of before.links) {
    const next = afterById.get(link.palaceId);
    const priorContact = contact(link.evidence, symbolKey);
    const nextContact = contact(next?.evidence, symbolKey);
    const row = {
      palaceId: link.palaceId, layer: link.layer,
      before: priorContact, after: nextContact,
    };
    if (!priorContact || !nextContact) {
      changes.push({...row, status: 'unavailable', addedSignals: null, removedSignals: null});
      continue;
    }

    const added = addedSignals(link.evidence.signals, next.evidence.signals);
    const removed = addedSignals(next.evidence.signals, link.evidence.signals);
    if (priorContact.transitSymbol !== nextContact.transitSymbol ||
        priorContact.elementRelation.type !== nextContact.elementRelation.type ||
        priorContact.elementRelation.direction !== nextContact.elementRelation.direction ||
        priorContact.repeatedBranch !== nextContact.repeatedBranch || added.length || removed.length) {
      changes.push({...row, status: 'changed', addedSignals: added, removedSignals: removed});
    }
  }
  const status = changes.some(row => row.status === 'unavailable') ? 'partial' : 'compared';
  return {...base, status, changes};
}

export function comparePalaceTransitContacts(before, after) {
  return {
    annual: compareTransit(before, after, 'annual'),
    decade: compareTransit(before, after, 'decade'),
  };
}
