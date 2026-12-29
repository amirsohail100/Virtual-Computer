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
    echo: a => a, date: () => String(new Date()), uname: () => 'QuadraOS 1.3 web',
    neofetch: () => `quadra@web\nOS: QuadraOS 1.3\nCores: ${navigator.hardwareConcurrency}\nScreen: ${screen.width}x${screen.height}`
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

Object.values(APPS).forEach(a => a.icon = '');
const tile = id => el('img', { src: `assets/icons/${id}.svg`, className: 'tile', alt: '', draggable: false });

document.addEventListener('DOMContentLoaded', () => {
  const focus = () => document.body.classList.toggle('focus');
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
