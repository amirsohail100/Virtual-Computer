// Right-click menu on the empty desktop
const ctxMenu = el('div', { className: 'panel ctx', hidden: true });
document.body.append(ctxMenu);
desktop.addEventListener('contextmenu', e => {
  if (e.target !== desktop) return;
  e.preventDefault();
  const item = (label, run) => el('button', { textContent: label, onclick: () => { ctxMenu.hidden = true; run(); } });
  ctxMenu.replaceChildren(
    item('New text file', () => { openApp('notes'); editor(tasks.lastChild.win.querySelector('.body'), prompt('File name', 'new.txt')?.trim() || 'new.txt'); }),
    item('Change wallpaper', () => openApp('wallpaper')),
    item('Display settings', () => openApp('settings')),
    item('Task Manager', () => openApp('tasks')),
    item('Refresh', () => location.reload()));
  ctxMenu.hidden = false;
  Object.assign(ctxMenu.style, { left: Math.min(e.clientX, innerWidth - 200) + 'px', top: Math.min(e.clientY, innerHeight - 210) + 'px' });
});
addEventListener('pointerdown', e => { if (!e.target.closest('.ctx')) ctxMenu.hidden = true; });
