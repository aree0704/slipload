// The decision engine: holds the one timed choice on screen, counts it down, applies the chosen
// option (or the default when the clock runs out) and keeps a record of what was chosen.

export function createDecisionEngine() {
  return {
    active: null,
    last: null,
    taken: 0,
    history: [],
    // decision: { id, title, seconds, defaultIndex, options: [{ label, consequence, apply(ctx) }] }
    raise(decision) {
      if (this.active) return false;
      this.active = Object.assign({ remaining: decision.seconds }, decision);
      return true;
    },
    // Picks option `index` now; returns the record of the choice.
    choose(index, ctx, byDefault) {
      const active = this.active;
      if (!active || index < 0 || index >= active.options.length) return null;
      const option = active.options[index];
      const choiceLabel = option.label;
      const effects = option.apply(ctx) || [];
      const record = { id: active.id, title: active.title, choice: index, choiceLabel, byDefault: !!byDefault, quick: active.seconds - active.remaining < 3, effects, time: ctx.time };
      this.last = record;
      this.history.push(record);
      this.taken += 1;
      this.active = null;
      return record;
    },
    update(dt, ctx) {
      const active = this.active;
      if (!active) return null;
      active.remaining -= dt;
      // Options may refresh their numbers while the card is up.
      if (active.refresh) active.refresh(ctx);
      if (active.remaining <= 0) return this.choose(active.defaultIndex, ctx, true);
      return null;
    },
    clear() {
      this.active = null;
    },
  };
}
