// ?fps=1: a small corner readout of frames per second, draw calls and triangles, refreshed twice
// a second. Never shown in screenshot mode.

export function fpsRequested(search) {
  return new URLSearchParams(search).get('fps') === '1';
}

export function createFpsReadout(app, parent) {
  const box = document.createElement('div');
  box.className = 'fps-readout';
  Object.assign(box.style, {
    position: 'absolute', right: '6px', bottom: '24px', padding: '3px 7px', zIndex: '20',
    font: 'bold 12px "DejaVu Sans Mono", monospace', color: '#9dff9d', background: 'rgba(6,16,31,0.75)',
    borderRadius: '4px', pointerEvents: 'none', whiteSpace: 'pre',
  });
  parent.appendChild(box);
  let lastFrames = app.debug.frames;
  let lastTime = performance.now();
  setInterval(() => {
    const now = performance.now();
    const fps = ((app.debug.frames - lastFrames) * 1000) / (now - lastTime);
    lastFrames = app.debug.frames;
    lastTime = now;
    const r = app.renderer;
    box.textContent = `${fps.toFixed(0)} FPS  ${app.debug.frameMs.toFixed(1)} MS\n${app.debug.calls} CALLS  ${(app.debug.triangles / 1000).toFixed(0)}K TRIS  ${r.domElement.width}x${r.domElement.height}`;
  }, 500);
  return box;
}
