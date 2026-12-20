// Keyboard state: which keys are held, and which were pressed since the last read.

export function createKeyboard(target) {
  const held = new Set();
  const pressed = new Set();
  const element = target || window;
  function onDown(event) {
    if (event.repeat) return;
    held.add(event.code);
    pressed.add(event.code);
    if (event.code === 'Space' || event.code.startsWith('Arrow') || event.code === 'Tab') event.preventDefault();
  }
  function onUp(event) {
    held.delete(event.code);
  }
  function onBlur() {
    held.clear();
  }
  element.addEventListener('keydown', onDown);
  element.addEventListener('keyup', onUp);
  window.addEventListener('blur', onBlur);
  return {
    isHeld(code) {
      return held.has(code);
    },
    anyHeld(codes) {
      for (const c of codes) if (held.has(c)) return true;
      return false;
    },
    // True once per press; the press is consumed.
    wasPressed(code) {
      if (!pressed.has(code)) return false;
      pressed.delete(code);
      return true;
    },
    anyPressed(codes) {
      let hit = false;
      for (const c of codes) if (this.wasPressed(c)) hit = true;
      return hit;
    },
    flush() {
      pressed.clear();
    },
    // Lets the play-test script press keys without real events.
    press(code) {
      held.add(code);
      pressed.add(code);
    },
    release(code) {
      held.delete(code);
    },
    dispose() {
      element.removeEventListener('keydown', onDown);
      element.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    },
  };
}
