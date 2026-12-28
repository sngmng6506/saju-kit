// Only validated natal positions can contribute evidence. Additional caller
// metadata must not create actors or change the ordering of visible evidence.
const POSITIONS=['year','month','day','hour'];
export function visiblePillarEntries(saju){
 return POSITIONS.map(position=>[position,saju.pillars[position]]).filter(([,pillar])=>pillar);
}
