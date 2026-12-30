// Small desktop and taskbar fixes
// 1. The mouse wheel scrolls the app strip when many apps are open
tasks.addEventListener('wheel', e => { e.preventDefault(); tasks.scrollLeft += e.deltaY || e.deltaX; }, { passive: false });

// 2. Keep new windows inside the desktop; focus the next window after one closes
new MutationObserver(changes => {
  changes.forEach(c => c.addedNodes.forEach(win => {
    if (!win.classList?.contains('win')) return;
    requestAnimationFrame(() => {
      win.style.top = Math.max(0, Math.min(win.offsetTop, desktop.clientHeight - win.offsetHeight)) + 'px';
      win.style.left = Math.max(0, Math.min(win.offsetLeft, desktop.clientWidth - win.offsetWidth)) + 'px';
    });
  }));
  if (changes.some(c => c.removedNodes.length)) {
    const top = [...desktop.querySelectorAll('.win:not([hidden])')].sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
    if (top) focusWin(top);
  }
}).observe(desktop, { childList: true });

// 3. Escape also closes the notification centre and the desktop picker
addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.panel').forEach(p => p.hidden = true);
});

// 4. A properly sized search icon, and the newest task scrolls into view
document.addEventListener('DOMContentLoaded', () => {
  $('#find').innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
  new MutationObserver(() => tasks.scrollLeft = tasks.scrollWidth).observe(tasks, { childList: true });
});
