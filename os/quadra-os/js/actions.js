// What shortcuts can do: windows, snapping, virtual desktops
const openWins = () => [...desktop.querySelectorAll('.win:not([hidden]):not(.away)')].sort((a, b) => b.style.zIndex - a.style.zIndex);
const front = () => openWins()[0];
const press = label => front()?.querySelector(`[aria-label=${label}]`).click();
const place = (l, t, w, h) => { const win = front(); if (!win) return; win.classList.remove('max'); Object.assign(win.style, { left: l, top: t, width: w, height: h }); };
let space = 1, spaces = 1, stash = [];
const showSpace = n => {
  space = Math.max(1, Math.min(spaces, n));
  [...tasks.children].forEach(t => t.win.classList.toggle('away', Number(t.win.dataset.space) !== space));
  toast(`Desktop ${space} of ${spaces}`);
};
new MutationObserver(all => all.forEach(m => m.addedNodes.forEach(w => { if (w.classList?.contains('win')) w.dataset.space = space; }))).observe(desktop, { childList: true });
tasks.addEventListener('click', e => { const n = Number(e.target.closest('button')?.win.dataset.space); if (n && n !== space) showSpace(n); });
const act = {
  open: id => () => openApp(id),
  close: () => press('Close'),
  quit: () => { const name = front()?.querySelector('.title span').textContent; openWins().filter(w => w.querySelector('.title span').textContent === name).forEach(w => w.querySelector('[aria-label=Close]').click()); },
  minimize: () => press('Minimize'),
  maximize: () => front()?.classList.add('max'),
  zoom: () => front()?.classList.toggle('max'),
  restore: () => front()?.classList.contains('max') ? front().classList.remove('max') : press('Minimize'),
  left: () => place('0px', '0px', '50%', '100%'),
  right: () => place('50%', '0px', '50%', '100%'),
  quarter: (x, y) => () => place(x, y, '50%', '50%'),
  center: () => { const w = front(); if (w) place(Math.max(0, (desktop.clientWidth - w.offsetWidth) / 2) + 'px', Math.max(0, (desktop.clientHeight - w.offsetHeight) / 2) + 'px', w.offsetWidth + 'px', w.offsetHeight + 'px'); },
  showDesktop: () => {
    const shown = openWins();
    if (shown.length) { stash = shown.reverse(); stash.forEach(w => w.querySelector('[aria-label=Minimize]').click()); }
    else stash.filter(w => w.isConnected).forEach(focusWin);
  },
  others: () => openWins().slice(1).forEach(w => w.querySelector('[aria-label=Minimize]').click()),
  start: () => menu.hidden = !menu.hidden,
  search: () => toggleSpot(),
  notices: () => $('#clock').click(),
  lock: () => { lock.classList.remove('gone'); lock.focus(); },
  full: () => document.fullscreenElement ? document.exitFullscreen() : goFull(),
  pinned: n => () => $('#pins').children[n]?.click(),
  newSpace: () => showSpace(++spaces),
  nextSpace: () => showSpace(space + 1),
  prevSpace: () => showSpace(space - 1),
  closeSpace: () => { if (spaces < 2) return; [...tasks.children].forEach(t => { if (t.win.dataset.space >= space) t.win.dataset.space = Math.max(1, t.win.dataset.space - 1); }); spaces--; showSpace(space - 1); }
};
