// Quadra Wave live wallpaper
const basePaint = paint;
paint = t => {
  if (wall !== 'quadra') return basePaint(t);
  const w = live.width = innerWidth, h = live.height = innerHeight, s = t / 1000;
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0c2233'); bg.addColorStop(.55, '#153a52'); bg.addColorStop(1, '#0a1426');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  const glow = (x, y, rx, ry, color, angle) => {
    ctx.save(); ctx.translate(x * w, y * h); ctx.rotate(angle); ctx.scale(rx * w, ry * h);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color); g.addColorStop(1, color.slice(0, 7) + '00');
    ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
  };
  const m = Math.sin(s / 6), n = Math.cos(s / 8);
  glow(.05, .55 + .05 * m, .45, .3, '#7a5ab8cc', -.25);
  glow(.3, .68 + .04 * n, .5, .16, '#5b63b8aa', -.3);
  glow(.75 + .03 * n, .3, .55, .13, '#3fe0d8dd', -.5 + .05 * m);
  glow(.88, .22 + .05 * m, .4, .28, '#1fa6c4bb', -.55);
  glow(.55, .52 + .04 * m, .5, .09, '#6fd6e877', -.38);
  glow(.85, .85, .5, .35, '#123a7acc', 0);
};
if (!store.get('v1')) { setWall('quadra'); store.set('v1', 1); }

APPS.calc.open = body => {
  body.closest('.win').classList.add('calc-win');
  let ex = '', done = false;
  const hist = el('small'), out = el('output', { textContent: '0' });
  const pretty = v => v.replaceAll('*', '×').replaceAll('/', '÷').replaceAll('-', '−');
  const value = v => { const n = Function('return ' + v.replace(/--/g, '- -'))(); return Number.isFinite(n) ? String(+n.toPrecision(12)) : 'Error'; };
  const press = k => {
    if (ex === 'Error') ex = '';
    if (done && /[\d.]/.test(k)) ex = '';
    done = false;
    if (k === 'C') { ex = ''; hist.textContent = ''; }
    else if (k === '⌫') ex = ex.slice(0, -1);
    else if (k === '=') { if (/\d$/.test(ex)) { hist.textContent = pretty(ex) + ' ='; ex = value(ex); done = true; } }
    else if (['%', '±', '1/x', 'x²', '√'].includes(k)) {
      ex = ex.replace(/(\d+\.?\d*(e[+-]?\d+)?)$/, v => k === '%' ? v / 100 : k === '±' ? '-' + v : k === '1/x' ? value('1/' + v) : k === 'x²' ? v * v : Math.sqrt(v));
    } else if ('+-*/'.includes(k)) { if (/\d\.?$/.test(ex)) ex += k; else if (ex) ex = ex.replace(/[+\-*/]+$/, '') + k; }
    else if (k !== '.' || !/\.\d*$/.test(ex)) ex += k;
    out.textContent = '\u200e' + (pretty(ex) || '0');
  };
  const pad = el('div', { className: 'pad' }, ...['%', 'C', '⌫', '/', '1/x', 'x²', '√', '*', '7', '8', '9', '-', '4', '5', '6', '+', '1', '2', '3', '=', '±', '0', '.'].map(k =>
    el('button', { textContent: pretty(k), className: k === '=' ? 'eq' : /\d|\./.test(k) && k !== '1/x' ? '' : 'op', onclick: () => press(k) })));
  pad.querySelector('.eq').style.gridRow = 'span 2';
  const box = el('div', { className: 'calc', tabIndex: 0 }, el('div', { className: 'screen' }, hist, out), pad);
  box.onkeydown = e => {
    const k = e.key === 'Enter' ? '=' : e.key === 'Backspace' ? '⌫' : e.key === 'Delete' ? 'C' : e.key;
    if (/^([\d.+\-*/=%]|C|⌫)$/.test(k)) { e.preventDefault(); e.stopPropagation(); press(k); }
  };
  body.append(box);
  box.focus();
};

editor = (body, name = 'notes.txt') => {
  let file = name;
  const text = el('textarea', { className: 'note', value: getFiles()[name] ?? '', ariaLabel: 'Text', spellcheck: false });
  const status = el('div', { className: 'status' });
  const update = () => {
    const lines = text.value.slice(0, text.selectionStart).split('\n');
    status.textContent = `${file}   |   Ln ${lines.length}, Col ${lines.at(-1).length + 1}   |   UTF-8`;
  };
  const save = as => {
    const n = as ? prompt('File name', file)?.trim() : file;
    if (!n) return;
    file = n; store.set('files', { ...getFiles(), [file]: text.value }); update();
  };
  const bar = el('div', { className: 'menubar' }, btn('New', () => { editor(body, prompt('File name', 'untitled.txt')?.trim() || 'untitled.txt'); }, ''),
    btn('Save', () => save(), ''), btn('Save as', () => save(true), ''), btn('Select all', () => text.select(), ''), btn('Word wrap', () => text.classList.toggle('nowrap'), ''));
  text.onkeyup = text.onclick = text.oninput = update;
  text.onkeydown = e => { if (e.ctrlKey && e.key === 's') { e.preventDefault(); save(); } };
  body.replaceChildren(bar, text, status);
  update();
};
APPS.notes.name = 'Notepad';
APPS.wallpaper = { name: 'Live Wallpaper', icon: '', open(body) {
  body.append(el('div', { className: 'chips' }, ...['quadra', 'ribbons', 'aurora', 'stars', 'waves'].map(v =>
    el('button', { textContent: v === 'quadra' ? 'Quadra Wave' : v[0].toUpperCase() + v.slice(1), onclick: () => setWall(v) }))));
}};

document.addEventListener('DOMContentLoaded', () => {
  const bar = $('#topbar'), title = bar.querySelector('b');
  bar.querySelector('time').remove();
  const close = () => bar.querySelector('.drop')?.remove();
  const each = sel => document.querySelectorAll(sel).forEach(b => b.click());
  const menus = {
    File: [['New note', () => openApp('notes')], ['File Explorer', () => openApp('files')]],
    View: [['Glassy', () => setGlass('clear')], ['Glossy-Blurry', () => setGlass('frost')], ['Full Blur', () => setGlass('full')], ['Fullscreen', goFull]],
    Go: [['This PC', () => openApp('pc')], ['Terminal', () => openApp('terminal')], ['Settings', () => openApp('settings')]],
    Window: [['Minimize all', () => each('.win:not([hidden]) [aria-label=Minimize]')], ['Close all', () => each('.win [aria-label=Close]')]],
    Help: [['About QuadraOS', () => openApp('about')]]
  };
  const logo = pic('logo', 'Quadra'); logo.width = 18;
  bar.prepend(logo);
  bar.append(...Object.entries(menus).map(([name, items]) => {
    const b = btn(name, () => {
      close();
      const drop = el('div', { className: 'drop' }, ...items.map(([label, run]) => btn(label, () => { close(); run(); }, '')));
      drop.style.left = b.offsetLeft + 'px';
      bar.append(drop);
    }, '');
    return b;
  }));
  addEventListener('pointerdown', e => { if (!e.target.closest('#topbar')) close(); });
  const net = el('span'), power = el('span'), clock = btn('', () => $('#clock').click(), '');
  clock.onpointerdown = e => e.stopPropagation();
  bar.append(el('div', { className: 'tray' }, net, power, btn('🔍', () => toggleSpot(true), ''), clock));
  navigator.getBattery?.().then(b => {
    const show = () => power.textContent = `🔋 ${Math.round(b.level * 100)}%`;
    show(); b.onlevelchange = show;
  });
  const tick = () => {
    net.textContent = navigator.onLine ? '📶 Online' : 'Offline';
    clock.textContent = new Date().toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };
  tick(); setInterval(tick, 1000);
  title.textContent = 'QuadraOS 1.3';
  $('#start').replaceChildren(pic('logo', 'Start'));
  document.body.append($('#glass'));
  new MutationObserver(() => {
    const open = [...tasks.children].map(t => t.textContent.trim());
    document.querySelectorAll('#pins button').forEach(p => p.hidden = open.includes(p.title));
  }).observe(tasks, { childList: true });
});
