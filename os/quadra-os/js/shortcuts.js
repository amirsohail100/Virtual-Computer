// Alt+D show desktop, Alt+E File Explorer, Alt+W close the front window
addEventListener('keydown', e => {
  if (!e.altKey || e.ctrlKey || !lock.classList.contains('gone')) return;
  const run = {
    KeyD: () => document.querySelectorAll('.win:not([hidden]) [aria-label=Minimize]').forEach(b => b.click()),
    KeyE: () => openApp('files'),
    KeyW: () => [...desktop.querySelectorAll('.win:not([hidden])')].sort((a, b) => b.style.zIndex - a.style.zIndex)[0]?.querySelector('[aria-label=Close]').click()
  }[e.code];
  if (run) { e.preventDefault(); run(); }
});
