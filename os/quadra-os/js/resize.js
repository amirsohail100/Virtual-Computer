// Resize every window from any edge or corner
new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(win => {
  if (!win.classList?.contains('win')) return;
  ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].forEach(dir => {
    const h = el('i', { className: 'grip ' + dir });
    h.onpointerdown = e => {
      e.preventDefault(); h.setPointerCapture(e.pointerId);
      const x = e.clientX, y = e.clientY, l = win.offsetLeft, t = win.offsetTop, w = win.offsetWidth, ht = win.offsetHeight;
      h.onpointermove = m => {
        const dx = m.clientX - x, dy = m.clientY - y, s = win.style;
        if (dir.includes('e')) s.width = Math.max(280, w + dx) + 'px';
        if (dir.includes('s')) s.height = Math.max(220, ht + dy) + 'px';
        if (dir.includes('w')) { const nw = Math.max(280, w - dx); s.width = nw + 'px'; s.left = l + w - nw + 'px'; }
        if (dir.includes('n')) { const nh = Math.max(220, Math.min(ht - dy, t + ht)); s.height = nh + 'px'; s.top = t + ht - nh + 'px'; }
      };
      h.onpointerup = h.onpointercancel = () => h.onpointermove = null;
    };
    win.append(h);
  });
}))).observe(desktop, { childList: true });
