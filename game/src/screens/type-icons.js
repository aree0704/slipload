// Small icons for the mission types and medals, drawn in code onto little canvases for the board
// and the debrief.

const ICON_DRAWERS = {
  ring(g, s, color) {
    g.strokeStyle = color;
    g.lineWidth = s * 0.14;
    g.beginPath();
    g.ellipse(s / 2, s / 2, s * 0.32, s * 0.36, 0, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#ffffff';
    g.fillRect(s * 0.46, s * 0.1, s * 0.08, s * 0.16);
  },
  crate(g, s, color) {
    g.fillStyle = color;
    g.fillRect(s * 0.28, s * 0.42, s * 0.44, s * 0.4);
    g.strokeStyle = '#06101f';
    g.lineWidth = s * 0.05;
    g.strokeRect(s * 0.28, s * 0.42, s * 0.44, s * 0.4);
    g.beginPath();
    g.moveTo(s * 0.28, s * 0.42);
    g.lineTo(s * 0.72, s * 0.82);
    g.stroke();
    g.strokeStyle = '#ffffff';
    g.lineWidth = s * 0.04;
    g.beginPath();
    g.arc(s / 2, s * 0.34, s * 0.26, Math.PI, 0);
    g.moveTo(s * 0.24, s * 0.34);
    g.lineTo(s * 0.32, s * 0.42);
    g.moveTo(s * 0.76, s * 0.34);
    g.lineTo(s * 0.68, s * 0.42);
    g.stroke();
  },
  runway(g, s, color) {
    g.fillStyle = '#39424f';
    g.beginPath();
    g.moveTo(s * 0.4, s * 0.12);
    g.lineTo(s * 0.6, s * 0.12);
    g.lineTo(s * 0.8, s * 0.9);
    g.lineTo(s * 0.2, s * 0.9);
    g.closePath();
    g.fill();
    g.fillStyle = color;
    for (let i = 0; i < 4; i++) g.fillRect(s * 0.48, s * (0.2 + i * 0.18), s * 0.04, s * 0.1);
  },
};

Object.assign(ICON_DRAWERS, {
  ceiling(g, s, color) {
    g.strokeStyle = color;
    g.lineWidth = s * 0.08;
    g.setLineDash([s * 0.1, s * 0.06]);
    g.beginPath();
    g.moveTo(s * 0.08, s * 0.3);
    g.lineTo(s * 0.92, s * 0.3);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#c45a34';
    g.beginPath();
    g.moveTo(0, s);
    g.lineTo(s * 0.2, s * 0.45);
    g.lineTo(s * 0.35, s);
    g.moveTo(s * 0.65, s);
    g.lineTo(s * 0.82, s * 0.4);
    g.lineTo(s, s);
    g.fill();
    g.fillStyle = '#ffffff';
    g.fillRect(s * 0.35, s * 0.58, s * 0.3, s * 0.08);
  },
  shuttle(g, s, color) {
    g.fillStyle = color;
    g.fillRect(s * 0.1, s * 0.5, s * 0.3, s * 0.3);
    g.fillRect(s * 0.6, s * 0.5, s * 0.3, s * 0.3);
    g.strokeStyle = '#ffffff';
    g.lineWidth = s * 0.07;
    g.beginPath();
    g.moveTo(s * 0.25, s * 0.38);
    g.quadraticCurveTo(s * 0.5, s * 0.05, s * 0.75, s * 0.38);
    g.lineTo(s * 0.64, s * 0.3);
    g.stroke();
  },
  water(g, s, color) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(s * 0.5, s * 0.08);
    g.quadraticCurveTo(s * 0.86, s * 0.56, s * 0.5, s * 0.86);
    g.quadraticCurveTo(s * 0.14, s * 0.56, s * 0.5, s * 0.08);
    g.fill();
    g.fillStyle = '#ff8a3c';
    g.fillRect(s * 0.1, s * 0.86, s * 0.8, s * 0.1);
  },
  raft(g, s, color) {
    g.strokeStyle = color;
    g.lineWidth = s * 0.14;
    g.beginPath();
    g.ellipse(s / 2, s * 0.6, s * 0.34, s * 0.22, 0, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#ffffff';
    g.fillRect(s * 0.47, s * 0.05, s * 0.06, s * 0.3);
  },
  camera(g, s, color) {
    g.fillStyle = color;
    g.fillRect(s * 0.12, s * 0.3, s * 0.76, s * 0.5);
    g.fillRect(s * 0.3, s * 0.2, s * 0.2, s * 0.12);
    g.fillStyle = '#06101f';
    g.beginPath();
    g.arc(s / 2, s * 0.55, s * 0.16, 0, Math.PI * 2);
    g.fill();
  },
  spray(g, s, color) {
    g.fillStyle = '#ffffff';
    g.fillRect(s * 0.15, s * 0.22, s * 0.7, s * 0.08);
    g.fillStyle = color;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(s * (0.18 + i * 0.16), s * 0.32);
      g.lineTo(s * (0.1 + i * 0.16), s * 0.9);
      g.lineTo(s * (0.26 + i * 0.16), s * 0.9);
      g.fill();
    }
  },
  glide(g, s, color) {
    g.strokeStyle = color;
    g.lineWidth = s * 0.08;
    g.setLineDash([s * 0.08, s * 0.06]);
    g.beginPath();
    g.moveTo(s * 0.1, s * 0.2);
    g.lineTo(s * 0.85, s * 0.8);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(s * 0.1, s * 0.1);
    g.lineTo(s * 0.32, s * 0.24);
    g.lineTo(s * 0.12, s * 0.32);
    g.fill();
  },
  // A weaving line between two posts, with a crate riding it.
  slalom(g, s, color) {
    g.strokeStyle = color;
    g.lineWidth = s * 0.1;
    g.beginPath();
    g.moveTo(s * 0.5, s * 0.95);
    g.bezierCurveTo(s * 0.05, s * 0.7, s * 0.95, s * 0.35, s * 0.5, s * 0.05);
    g.stroke();
    g.fillStyle = '#ffffff';
    g.fillRect(s * 0.12, s * 0.22, s * 0.1, s * 0.24);
    g.fillRect(s * 0.78, s * 0.56, s * 0.1, s * 0.24);
    g.fillStyle = '#c98a4a';
    g.fillRect(s * 0.38, s * 0.4, s * 0.24, s * 0.2);
  },
});

export function drawTypeIcon(g, kind, size, color) {
  const draw = ICON_DRAWERS[kind] || ICON_DRAWERS.ring;
  g.clearRect(0, 0, size, size);
  draw(g, size, color);
}

export function iconCanvas(kind, size, color) {
  const canvas = document.createElement('canvas');
  canvas.width = size * 2;
  canvas.height = size * 2;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  const g = canvas.getContext('2d');
  g.scale(2, 2);
  drawTypeIcon(g, kind, size, color);
  return canvas;
}

// A medal disc with ribbon; 'none' draws an empty outline.
export function medalCanvas(medal, color, size) {
  const canvas = document.createElement('canvas');
  canvas.width = size * 2;
  canvas.height = size * 2;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  const g = canvas.getContext('2d');
  g.scale(2, 2);
  const r = size * 0.32;
  if (medal !== 'none') {
    g.fillStyle = '#2f7de1';
    g.beginPath();
    g.moveTo(size * 0.3, 0);
    g.lineTo(size * 0.5, size * 0.4);
    g.lineTo(size * 0.7, 0);
    g.fill();
  }
  g.beginPath();
  g.arc(size / 2, size * 0.6, r, 0, Math.PI * 2);
  if (medal === 'none') {
    g.strokeStyle = color;
    g.lineWidth = 1.5;
    g.setLineDash([3, 2]);
    g.stroke();
  } else {
    g.fillStyle = color;
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.35)';
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.beginPath();
    g.arc(size / 2 - r * 0.3, size * 0.6 - r * 0.3, r * 0.3, 0, Math.PI * 2);
    g.fill();
  }
  return canvas;
}
