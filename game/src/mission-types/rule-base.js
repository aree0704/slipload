// What every mission rule shares: the score ledger, the finish flag and the empty defaults for
// the HUD hooks (panel, target, callout, minimap marks, own HUD element).

export function createRuleBase(mission, typeLabel) {
  return {
    mission,
    typeLabel,
    score: 0,
    elapsed: 0,
    finished: null,
    ledger: [],
    events: {},
    // Adds points under a label; the debrief lists the ledger line by line.
    multiplier: 1,
    addScore(points, label) {
      // Objective points are multiplied while a press-on decision is paying; penalties are not.
      const p = Math.round(points > 0 ? points * this.multiplier : points);
      this.score += p;
      const row = this.ledger.find((r) => r.label === label);
      if (row) {
        row.points += p;
        row.count += 1;
      } else {
        this.ledger.push({ label, points: p, count: 1 });
      }
      return p;
    },
    // Counts something a feat may ask about later (gates passed, fires out, perfect drops).
    note(key, amount) {
      this.events[key] = (this.events[key] || 0) + (amount ?? 1);
    },
    finish(success, reason) {
      if (!this.finished) this.finished = { success, reason };
    },
    // Mission panel content: { counterLabel, done, total, lines: [..], tag }
    panel() {
      return { counterLabel: '', done: 0, total: 0, lines: [], tag: '' };
    },
    // The point the compass bug, minimap and distance line aim at: { x, y, z, name } or null.
    target() {
      return null;
    },
    // The status callout under the compass: { text, tone: 'good' | 'warn' | 'bad' } or null.
    callout() {
      return null;
    },
    // Minimap marks: [{ x, z, kind: 'gate' | 'zone' | 'fire' | 'swimmer' | 'lane' | 'strip', done, next }]
    marks() {
      return [];
    },
    // The mission type's own HUD element, drawn in the slot above the controls strip.
    drawHud() {},
    update() {},
    dispose() {},
  };
}

export function horizontalDistance(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

// Signed degrees to turn (positive = right) from a heading toward a point.
export function bearingError(state, x, z) {
  const want = (Math.atan2(x - state.pos.x, -(z - state.pos.z)) * 180) / Math.PI;
  let d = (want - state.heading) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

export function bearingTo(state, x, z) {
  let want = (Math.atan2(x - state.pos.x, -(z - state.pos.z)) * 180) / Math.PI;
  if (want < 0) want += 360;
  return want;
}
