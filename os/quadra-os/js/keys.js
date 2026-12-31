// Shortcut engine. When two systems use the same keys: Windows, then macOS, then Linux.
const RANK = { Windows: 3, macOS: 2, Linux: 1 };
const keymap = new Map(), overridden = [];
const bind = (os, combo, label, run) => {
  const old = keymap.get(combo), next = { os, combo, label, run };
  if (!old) return keymap.set(combo, next);
  if (RANK[os] > RANK[old.os]) { keymap.set(combo, next); overridden.push(old); }
  else overridden.push(next);
};
const comboOf = e => [e.ctrlKey && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift', e.metaKey && 'Meta', e.code].filter(Boolean).join('+');
addEventListener('keydown', e => {
  if (!lock.classList.contains('gone') || e.repeat || e.getModifierState('AltGraph')) return;
  let hit = keymap.get(comboOf(e));
  // Ctrl+Alt stands in for the Win / Cmd key when the system keeps that key
  if (!hit && e.ctrlKey && e.altKey && !e.metaKey) hit = keymap.get([e.shiftKey && 'Shift', 'Meta', e.code].filter(Boolean).join('+'));
  if (!hit) return;
  const typing = e.target.closest?.('input, textarea, select');
  if (typing && !e.altKey && !e.metaKey && !/^F\d+$/.test(e.code)) return;
  e.preventDefault();
  hit.run();
});
// In fullscreen, Chrome and Edge can hand system keys to the page
document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) navigator.keyboard?.lock?.().catch(() => {}); });
