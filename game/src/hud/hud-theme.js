// One panel style, one typeface, two accent colours: the drawing helpers every HUD element uses.

export const THEME = {
  font: '"Trebuchet MS", "DejaVu Sans", Verdana, sans-serif',
  panel: 'rgba(4, 16, 34, 0.72)',
  panelSolid: '#0b1c33',
  panelEdge: 'rgba(147, 221, 255, 0.9)',
  text: '#f2f8ff',
  dim: '#c9deef',
  amber: '#ffc53d',
  cyan: '#58e1ff',
  good: '#4ef08a',
  warn: '#ffb02e',
  bad: '#ff7964',
  gold: '#ffd84a',
  dark: '#06101f',
};

export function fontOf(size, weight) {
  return `${weight || 'bold'} ${size}px ${THEME.font}`;
}

export function text(g, str, x, y, size, color, align, weight) {
  g.font = fontOf(size, weight);
  g.textAlign = align || 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = color || THEME.text;
  g.fillText(str, x, y);
}

// Text with a dark outline, for labels drawn straight over the world.
export function outlinedText(g, str, x, y, size, color, align) {
  g.font = fontOf(size);
  g.textAlign = align || 'left';
  g.textBaseline = 'alphabetic';
  g.lineJoin = 'round';
  g.lineWidth = Math.max(3, size * 0.24);
  g.strokeStyle = 'rgba(4, 12, 24, 0.9)';
  g.strokeText(str, x, y);
  g.fillStyle = color || THEME.text;
  g.fillText(str, x, y);
}

export function roundRect(g, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + k, y);
  g.lineTo(x + w - k, y);
  g.arcTo(x + w, y, x + w, y + k, k);
  g.lineTo(x + w, y + h - k);
  g.arcTo(x + w, y + h, x + w - k, y + h, k);
  g.lineTo(x + k, y + h);
  g.arcTo(x, y + h, x, y + h - k, k);
  g.lineTo(x, y + k);
  g.arcTo(x, y, x + k, y, k);
  g.closePath();
}

// The standard panel: dark glass, a thin bright edge and an optional title tab.
export function panel(g, x, y, w, h, title, accent) {
  roundRect(g, x, y, w, h, 7);
  g.fillStyle = THEME.panel;
  g.fill();
  g.lineWidth = 1.5;
  g.strokeStyle = accent || THEME.panelEdge;
  g.stroke();
  if (title) {
    g.fillStyle = accent || THEME.cyan;
    g.fillRect(x + 8, y + 7, 3, 12);
    text(g, title, x + 16, y + 18, 12, accent || THEME.cyan);
  }
}

export function bar(g, x, y, w, h, fraction, color, back) {
  g.fillStyle = back || 'rgba(255,255,255,0.14)';
  g.fillRect(x, y, w, h);
  g.fillStyle = color;
  g.fillRect(x, y, Math.max(0, Math.min(1, fraction)) * w, h);
}

export function pill(g, x, y, w, h, fill, label, labelColor, size) {
  roundRect(g, x, y, w, h, h / 2);
  g.fillStyle = fill;
  g.fill();
  fitText(g, label, x + w / 2, y + h / 2 + (size || 12) * 0.36, w - 6, size || 12, labelColor || THEME.dark, 'center');
}

export function keycap(g, x, y, label, width) {
  g.font = fontOf(11);
  const w = width || Math.max(18, g.measureText(label).width + 10);
  roundRect(g, x, y, w, 16, 3);
  g.fillStyle = '#e9f2fb';
  g.fill();
  g.fillStyle = '#8fa4ba';
  g.fillRect(x + 2, y + 14, w - 4, 2);
  text(g, label, x + w / 2, y + 12, 11, '#0b1c33', 'center');
  return w;
}

export function healthColor(health) {
  return health > 0.9 ? THEME.good : health > 0.6 ? THEME.amber : THEME.bad;
}

export function toneColor(tone) {
  return tone === 'good' ? THEME.good : tone === 'bad' ? THEME.bad : tone === 'gold' ? THEME.gold : THEME.warn;
}

// Condense long captions horizontally first, keeping the cap height legible.
export function fitText(g, str, x, y, maxWidth, size, color, align) {
  let s = size;
  g.font = fontOf(s);
  while (s > 11 && g.measureText(str).width > maxWidth * 1.22) {
    s -= 0.5;
    g.font = fontOf(s);
  }
  g.textAlign = align || 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = color || THEME.text;
  g.fillText(str, x, y, maxWidth);
  return s;
}
