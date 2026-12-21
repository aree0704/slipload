// Mouse flying: hold the left button and move from where you pressed to deflect the stick,
// wheel for throttle, right-drag to look around in the cockpit.

export function createMouseStick(canvas, handlePress) {
  const stick = { active: false, x: 0, y: 0, wheel: 0, lookYaw: 0, lookPitch: 0, looking: false };
  let originX = 0;
  let originY = 0;
  let lookX = 0;
  let lookY = 0;
  const RANGE = 150;
  function onDown(event) {
    if (event.button === 0) {
      if (handlePress?.(event)) return;
      stick.active = true;
      originX = event.clientX;
      originY = event.clientY;
      stick.x = 0;
      stick.y = 0;
    } else if (event.button === 2) {
      stick.looking = true;
      lookX = event.clientX;
      lookY = event.clientY;
    }
  }
  function onMove(event) {
    if (stick.active) {
      stick.x = Math.max(-1, Math.min(1, (event.clientX - originX) / RANGE));
      stick.y = Math.max(-1, Math.min(1, (event.clientY - originY) / RANGE));
    }
    if (stick.looking) {
      stick.lookYaw = -(event.clientX - lookX) / 300;
      stick.lookPitch = -(event.clientY - lookY) / 400;
    }
  }
  function onUp(event) {
    if (event.button === 0) {
      stick.active = false;
      stick.x = 0;
      stick.y = 0;
    } else if (event.button === 2) {
      stick.looking = false;
      stick.lookYaw = 0;
      stick.lookPitch = 0;
    }
  }
  function onWheel(event) {
    stick.wheel += event.deltaY < 0 ? 1 : -1;
    event.preventDefault();
  }
  function onMenu(event) {
    event.preventDefault();
  }
  canvas.addEventListener('mousedown', onDown);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('contextmenu', onMenu);
  return {
    stick,
    // Wheel notches since the last read.
    takeWheel() {
      const w = stick.wheel;
      stick.wheel = 0;
      return w;
    },
    dispose() {
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('contextmenu', onMenu);
    },
  };
}
