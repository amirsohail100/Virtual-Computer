const getDirs = () => store.get('dirs', ['Documents', 'Pictures', 'Downloads']);
const parent = p => p.split('/').slice(0, -1).join('/');
const base = p => p.split('/').pop();
const btn = (textContent, onclick, className = 'btn') => el('button', { textContent, onclick, className });

function explorer(body, dir = '') {
  const go = d => explorer(body, d), files = getFiles();
  const make = folder => {
    const name = prompt(folder ? 'Folder name' : 'File name')?.trim().replaceAll('/', '-');
    if (!name) return;
    const path = dir ? `${dir}/${name}` : name;
    if (folder) store.set('dirs', [...new Set([...getDirs(), path])]);
    else store.set('files', { ...files, [path]: files[path] ?? '' });
    go(dir);
  };
  const side = el('aside', {}, ...['', ...getDirs()].map(d => btn(d || 'Home', () => go(d), d === dir ? 'on' : '')));
  const rows = [
    ...getDirs().filter(d => parent(d) === dir).map(d => btn('📁 ' + base(d), () => go(d), 'item')),
    ...Object.keys(files).filter(f => parent(f) === dir).map(f => btn('📄 ' + base(f), () => editor(body, f), 'item'))
  ];
  body.replaceChildren(el('div', { className: 'explorer' }, side, el('section', {},
    el('div', { className: 'row' }, btn('New file', () => make(false)), btn('New folder', () => make(true))),
    ...(rows.length ? rows : ['This folder is empty. Create a file to start.']))));
}
APPS.files.open = body => explorer(body);

APPS.pc = { name: 'This PC', open(body) {
  const used = JSON.stringify(getFiles()).length / 1024;
  body.append(el('h3', { textContent: 'Folders' }),
    el('div', { className: 'row' }, ...getDirs().filter(d => !parent(d)).map(d => btn('📁 ' + d, () => explorer(body, d), 'item'))),
    el('h3', { textContent: 'Drives' }), 'Quadra Drive (C:)',
    el('progress', { max: 5120, value: used }),
    `${used.toFixed(1)} KB used of about 5 MB browser storage`);
}};

APPS.paint = { name: 'Paint', open(body) {
  const color = el('input', { type: 'color', value: '#0a6cff', ariaLabel: 'Color' });
  const size = el('input', { type: 'range', min: 1, max: 30, value: 5, ariaLabel: 'Brush size' });
  const c = el('canvas', { width: 800, height: 500, className: 'paint' });
  const x = c.getContext('2d');
  const pos = e => [e.offsetX * c.width / c.clientWidth, e.offsetY * c.height / c.clientHeight];
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); x.beginPath(); x.moveTo(...pos(e)); };
  c.onpointermove = e => {
    if (!e.buttons) return;
    Object.assign(x, { strokeStyle: color.value, lineWidth: +size.value, lineCap: 'round' });
    x.lineTo(...pos(e)); x.stroke();
  };
  const save = btn('Save PNG', () => el('a', { href: c.toDataURL(), download: 'quadra-paint.png' }).click());
  body.append(el('div', { className: 'row' }, color, size, btn('Clear', () => x.clearRect(0, 0, 800, 500)), save), c);
}};

APPS.terminal.open = body => {
  body.classList.add('term');
  let cwd = '';
  const log = el('pre', { textContent: 'Quadra shell. Type help.\n' });
  const inp = el('input', { ariaLabel: 'Command' });
  const full = n => cwd ? `${cwd}/${n}` : n;
  const cmds = {
    help: () => 'pwd ls cd mkdir touch cat rm echo date uname neofetch clear',
    pwd: () => '/home/quadra/' + cwd,
    ls: () => [...getDirs().filter(d => parent(d) === cwd).map(d => base(d) + '/'), ...Object.keys(getFiles()).filter(f => parent(f) === cwd).map(base)].join('  '),
    cd: a => { const t = a === '..' ? parent(cwd) : !a || a === '~' ? '' : full(a); if (t && !getDirs().includes(t)) return 'cd: no such folder'; cwd = t; return ''; },
    mkdir: a => { if (a) store.set('dirs', [...new Set([...getDirs(), full(a)])]); return ''; },
    touch: a => { const f = getFiles(); if (a) store.set('files', { ...f, [full(a)]: f[full(a)] ?? '' }); return ''; },
    cat: a => getFiles()[full(a)] ?? 'cat: no such file',
    rm: a => { const f = getFiles(); if (!(full(a) in f)) return 'rm: no such file'; delete f[full(a)]; store.set('files', f); return ''; },
    echo: a => a, date: () => String(new Date()), uname: () => 'QuadraOS 0.3 web',
    neofetch: () => `quadra@web\nOS: QuadraOS 0.3\nCores: ${navigator.hardwareConcurrency}\nScreen: ${screen.width}x${screen.height}`
  };
  inp.onkeydown = e => {
    if (e.key !== 'Enter') return;
    const [c, ...a] = inp.value.trim().split(' ');
    if (c === 'clear') log.textContent = '';
    else log.textContent += `~/${cwd}$ ${inp.value}\n${Object.hasOwn(cmds, c) ? cmds[c](a.join(' ')) : 'command not found'}\n`;
    inp.value = ''; body.scrollTop = body.scrollHeight;
  };
  body.append(log, el('div', { className: 'row' }, '$', inp));
};

const ART = {
  pc: ['#2b8cff', '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8m-4-4v4"/>'],
  files: ['#f5a300', '<path d="M3 6h7l2 2h9v11H3z"/>'],
  notes: ['#f06a3c', '<path d="M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h3"/>'],
  calc: ['#19a974', '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h1m6 0h1M8 16h1m6 0h1"/>'],
  terminal: ['#222b3a', '<path d="m5 7 5 5-5 5m8 0h6"/>'],
  settings: ['#6b7688', '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>'],
  paint: ['#d6489c', '<path d="M4 20c5 0 2-6 6-6m0 0 9-10 2 2-10 9z"/>'],
  about: ['#6a5cff', '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>']
};
Object.values(APPS).forEach(a => a.icon = '');
const tile = id => el('b', { className: 'tile', style: `--c:${ART[id][0]}`, innerHTML: `<svg viewBox="0 0 24 24">${ART[id][1]}</svg>` });

document.addEventListener('DOMContentLoaded', () => {
  const ids = ['pc', 'files', 'notes', 'paint', 'calc', 'terminal', 'settings', 'about'];
  const item = (id, cls) => el('button', { className: cls, onclick: () => openApp(id) }, tile(id), APPS[id].name);
  $('#icons').replaceChildren(...ids.map(id => item(id, 'icon')));
  const focus = () => document.body.classList.toggle('focus');
  menu.replaceChildren(menu.querySelector('.find'), el('h3', { textContent: 'Pinned' }), ...ids.map(id => item(id, '')),
    el('footer', {}, 'Quadra user', btn('Focus mode', focus), btn('Restart', () => location.reload())));

  const name = el('b', { textContent: 'QuadraOS' }), time = el('time');
  const bar = el('header', { id: 'topbar' }, name, time);
  document.body.append(bar);
  const tick = () => time.textContent = new Date().toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  tick(); setInterval(tick, 1000);
  addEventListener('pointerup', e => {
    const win = e.target.closest?.('.title')?.parentElement;
    if (!win || e.target.closest('button')) return;
    if (e.clientX < 12 || e.clientX > innerWidth - 12)
      Object.assign(win.style, { left: e.clientX < 12 ? '0px' : '50%', top: '0px', width: '50%', height: '100%' });
  });
  addEventListener('pointerdown', e => {
    const win = e.target.closest?.('.win');
    if (!win) return;
    document.querySelectorAll('.win').forEach(w => w.classList.toggle('front', w === win));
    name.textContent = 'QuadraOS  |  ' + win.querySelector('.title span').textContent.trim();
  }, true);
  addEventListener('keydown', e => { if (e.ctrlKey && e.shiftKey && e.code === 'KeyF') { e.preventDefault(); focus(); } });
});
