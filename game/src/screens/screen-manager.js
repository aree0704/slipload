// Shows one DOM screen at a time over the 3D view (title, board, pause, debrief) and gives
// screens a tiny element builder so they stay short.

export function createScreenManager(root) {
  let current = null;
  return {
    root,
    get current() {
      return current ? current.name : null;
    },
    show(name, element) {
      this.hide();
      element.classList.add('screen', 'is-open', `screen-${name}`);
      root.appendChild(element);
      current = { name, element };
      return element;
    },
    hide() {
      if (current) current.element.remove();
      current = null;
    },
  };
}

// el('div.card.big', { text, html, onclick, style }, children)
export function el(spec, props, children) {
  const [tag, ...classes] = spec.split('.');
  const node = document.createElement(tag || 'div');
  if (classes.length) node.className = classes.join(' ');
  const p = props || {};
  if (p.text !== undefined) node.textContent = p.text;
  if (p.onclick) node.addEventListener('click', p.onclick);
  if (p.style) Object.assign(node.style, p.style);
  if (p.title) node.title = p.title;
  for (const child of children || []) if (child) node.appendChild(child);
  return node;
}
