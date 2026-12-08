export function linkPalaceTransitContact(palace, natal, arrival, contact, symbolKey) {
  const common = {
    palaceId: palace.id, palaceName: palace.name, position: palace.position, layer: palace.layer,
    occupants: palace.occupants, effectsConfirmed: false,
  };
  if (!palace.available) return {...common, status: 'missing-pillar', evidence: null};
  const isStem = palace.layer === 'stem';
  const evidence = isStem ? {
    [symbolKey]: arrival.pillar.stem, natalSymbol: natal.stem, elementRelation: contact.stemRelation,
    signals: contact.stemCombination ? [contact.stemCombination] : [],
  } : {
    [symbolKey]: arrival.pillar.branch, natalSymbol: natal.branch, elementRelation: contact.branchRelation,
    signals: contact.branchSignals, repeatedBranch: contact.repeatedBranch,
  };
  return {...common, status: 'observed', evidence};
}

export function groupLinksForTransit(native, layer) {
  return native.groups.combined.filter(group => group.newMembership && group.requiredTransitLayers.includes(layer))
    .map(group => ({...group, palaceIds: group.occurrences.filter(row => row.id !== layer).map(row => row.id + '-branch')}));
}
