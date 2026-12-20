// Feats about the signature rule: the freight, the centre of gravity and the calls you make.
// Each test reads one finished sortie: (result, decisions, career) -> true when earned.

export const CARGO_FEATS = [
  { id: 'tightNet', name: 'TIGHT NET', text: 'Finish a sortie with freight that never slid', test: (r) => r.success && r.cargo.carried > 0 && r.cargo.slideMetres < 0.02 },
  { id: 'inTheBox', name: 'IN THE BOX', text: 'Finish with the CG never past a third of its limit', test: (r) => r.success && r.cargo.carried > 0 && r.cargo.worstShift < 0.34 },
  { id: 'wallToWall', name: 'WALL TO WALL', text: 'Finish a sortie after the load hit the CG limit', test: (r) => r.success && r.cargo.worstShift >= 0.99 },
  { id: 'flyItBack', name: 'FLY IT BACK', text: 'Shift the load and walk it back to centre in the air', test: (r) => r.cargo.worstShift > 0.5 && r.cargo.slideMetres > 1.2 && r.success },
  { id: 'everyCrate', name: 'EVERY CRATE', text: 'Finish without jettisoning a single crate', test: (r) => r.success && r.cargo.carried >= 5 && r.cargo.jettisoned === 0 },
  { id: 'lighten', name: 'LIGHTEN SHIP', text: 'Jettison crates to save a sortie and still finish', test: (r) => r.success && r.cargo.jettisoned > 0 },
  { id: 'pressedOn', name: 'PRESSED ON', text: 'Choose PRESS ON on a card and finish', test: (r, d) => r.success && d.some((x) => !x.byDefault && /PRESS ON/.test(x.choiceLabel)) },
  { id: 'quickCall', name: 'QUICK CALL', text: 'Answer a decision card in under 3 seconds', test: (r, d) => d.some((x) => !x.byDefault && x.quick) },
  { id: 'wiseDivert', name: 'WISE DIVERT', text: 'Divert from a card and stop on the strip', test: (r) => r.success && r.diverted },
];
