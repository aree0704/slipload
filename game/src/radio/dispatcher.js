// The dispatcher radio: takes events from the rules and the flight watch, picks a line that has
// not just been said, respects priorities and gaps, and holds the line on screen for a few seconds.

import { RADIO_LINES, DISPATCHER } from './radio-lines.js';
import { createRng } from '../core/random.js';

const HOLD_SECONDS = 4.2;

export function createDispatcher(seed) {
  const rng = createRng((seed || 1) + 2221);
  const lastSaid = {};
  const lastIndex = {};
  let clock = 0;
  let current = null;
  const history = [];
  return {
    name: DISPATCHER.name,
    history,
    // Asks the dispatcher to speak about an event; returns true if she does.
    event(name) {
      const entry = RADIO_LINES[name];
      if (!entry) return false;
      if (lastSaid[name] !== undefined && clock - lastSaid[name] < entry.gap) return false;
      if (current && current.until > clock && current.priority > entry.priority) return false;
      let index = Math.floor(rng() * entry.lines.length);
      if (entry.lines.length > 1 && index === lastIndex[name]) index = (index + 1) % entry.lines.length;
      lastIndex[name] = index;
      lastSaid[name] = clock;
      current = { text: entry.lines[index], priority: entry.priority, until: clock + HOLD_SECONDS, at: clock, event: name };
      history.push(current);
      if (history.length > 30) history.shift();
      return true;
    },
    // Says a line written by a mission (a brief, a named target).
    say(text, priority) {
      current = { text, priority: priority ?? 3, until: clock + HOLD_SECONDS + 1, at: clock, event: 'custom' };
      history.push(current);
    },
    update(dt) {
      clock += dt;
    },
    // The line to show now, or the last one faded, or null.
    line() {
      if (!current) return null;
      const left = current.until - clock;
      if (left < -6) return null;
      return { text: current.text, fresh: left > 0, age: clock - current.at };
    },
    spokenCount() {
      return history.length;
    },
  };
}
