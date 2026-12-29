const root = document.documentElement.style;
const setAccent = c => { root.setProperty('--accent2', c); store.set('accent', c); };
setAccent(store.get('accent', '#0a6cff'));

APPS.settings.open = body => {
  const card = (title, ...kids) => el('section', { className: 'card' }, el('b', { textContent: title }), ...kids);
  const chips = (list, current, set) => {
    const box = el('div', { className: 'chips' });
    box.append(...list.map(([v, label]) => {
      const b = el('button', { textContent: label, className: v === current ? 'on' : '' });
      b.onclick = () => { set(v); [...box.children].forEach(x => x.classList.toggle('on', x === b)); };
      return b;
    }));
    return box;
  };
  const dots = el('div', { className: 'chips' }, ...['#0a6cff', '#e5484d', '#8b5cf6', '#16a36a', '#e8730c'].map(c =>
    el('button', { className: 'dot', ariaLabel: 'Accent ' + c, style: '--c:' + c, onclick: () => setAccent(c) })));
  const used = JSON.stringify(getFiles()).length / 1024;
  body.append(el('div', { className: 'settings' },
    card('Glass look', chips([['clear', 'Glassy'], ['frost', 'Glassy blur'], ['full', 'Full blur']], document.body.dataset.glass, setGlass)),
    card('Accent color', dots),
    card('Live wallpaper', chips([['ribbons', 'Ribbons'], ['aurora', 'Aurora'], ['stars', 'Stars'], ['waves', 'Waves']], wall, setWall)),
    card('Storage', el('progress', { max: 5120, value: used }), used.toFixed(1) + ' KB used'),
    card('Display', btn('Enter fullscreen', goFull), btn('Lock screen', () => lock.classList.remove('gone')))));
};
APPS.about.open = body => body.append(el('h2', { textContent: 'QuadraOS 1.4' }), 'A web desktop built with HTML, CSS and JavaScript.');

const big = el('time'), day = el('div');
const lock = el('button', { id: 'lock', ariaLabel: 'Unlock' }, big, day,
  el('div', { className: 'card' }, el('b', { textContent: 'Welcome back' }), `${Object.keys(getFiles()).length} file(s) on your Quadra Drive`),
  el('small', { textContent: 'Click or press Enter to unlock' }));
lock.onclick = () => lock.classList.add('gone');
document.body.append(lock);
lock.focus();
const clockTick = () => {
  const d = new Date();
  big.textContent = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[ap]m/i, '');
  day.textContent = d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
};
clockTick(); setInterval(clockTick, 1000);

const panel = el('aside', { className: 'panel', hidden: true });
document.body.append(panel);
$('#clock').onclick = () => {
  const d = new Date(), y = d.getFullYear(), m = d.getMonth();
  const cells = [...'SMTWTFS', ...Array(new Date(y, m, 1).getDay()).fill(''), ...Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => i + 1)];
  panel.replaceChildren(el('b', { textContent: d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) }),
    el('div', { className: 'cal' }, ...cells.map(n => el('span', { textContent: n, className: n === d.getDate() ? 'today' : '' }))),
    el('div', { className: 'chips' }, btn('Focus mode', () => document.body.classList.toggle('focus')), btn('Settings', () => { panel.hidden = true; openApp('settings'); }), btn('Lock', () => { panel.hidden = true; lock.classList.remove('gone'); })));
  panel.hidden = !panel.hidden;
};
addEventListener('pointerdown', e => { if (!e.target.closest('.panel, #clock')) panel.hidden = true; });
