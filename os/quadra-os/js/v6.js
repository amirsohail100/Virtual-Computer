const pic = (n, alt = '') => el('img', { src: `assets/icons/${n}.svg`, alt, draggable: false });

function fileManager(body, dir = '', back = []) {
  const files = getFiles(), go = d => fileManager(body, d, [...back, dir]);
  const dirs = getDirs().filter(d => parent(d) === dir), names = Object.keys(files).filter(f => parent(f) === dir && !store.get('trash', []).includes(f));
  const preview = el('figure', { textContent: 'Select a file to preview' });
  const main = el('main');
  let picked;
  const remove = () => {
    if (!picked) return toast('Select a file or folder first');
    const [path, isDir] = picked;
    if (isDir && (Object.keys(files).some(f => parent(f) === path) || getDirs().some(d => parent(d) === path))) return toast('Folder is not empty');
    if (!confirm(`Delete ${base(path)}?`)) return;
    if (isDir) store.set('dirs', getDirs().filter(d => d !== path));
    else { const all = getFiles(); delete all[path]; store.set('files', all); }
    fileManager(body, dir, back);
  };
  const entry = (label, icon, open, show, path) => {
    const b = el('button', { ondblclick: open }, pic(icon), label);
    b.onclick = () => { picked = [path, icon === 'folder']; [...main.children].forEach(x => x.classList.toggle('on', x === b)); preview.textContent = show; };
    b.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); open(); } };
    main.append(b);
  };
  dirs.forEach(d => entry(base(d), 'folder', () => go(d), 'Folder: ' + base(d), d));
  names.forEach(f => entry(base(f), 'file', () => editor(body, f), files[f].slice(0, 400), f));
  const add = folder => {
    const n = prompt(folder ? 'Folder name' : 'File name')?.trim().replaceAll('/', '-');
    if (!n) return;
    const path = dir ? `${dir}/${n}` : n;
    if (folder) store.set('dirs', [...new Set([...getDirs(), path])]);
    else store.set('files', { ...getFiles(), [path]: getFiles()[path] ?? '' });
    fileManager(body, dir, back);
  };
  const used = JSON.stringify(files).length / 1024;
  body.replaceChildren(el('div', { className: 'fx' },
    el('nav', {}, btn('←', () => back.length && fileManager(body, back.at(-1), back.slice(0, -1)), ''), btn('↑', () => go(parent(dir)), ''),
      el('span', { className: 'crumb', textContent: ['This PC', 'Quadra OS', ...dir.split('/').filter(Boolean)].join('  ›  ') }),
      btn('+ File', () => add(false)), btn('+ Folder', () => add(true)), btn('Delete', remove)),
    el('aside', {}, el('b', { textContent: '★ Quick Access' }), ...getDirs().filter(d => !parent(d)).map(d => btn(d, () => go(d), '')),
      el('b', { textContent: 'This PC' }), btn('Quadra Drive (C:)', () => go(''), ''), el('progress', { max: 5120, value: used }), `${used.toFixed(1)} KB of ~5 MB`),
    main, preview, el('footer', { textContent: `${dirs.length + names.length} items. Double-click to open.` })));
}
APPS.files = { name: 'File Explorer', icon: '', open: b => fileManager(b) };
APPS.pc.open = b => fileManager(b);

APPS.code = { name: 'Code Editor', icon: '', open(body) {
  const code = el('textarea', { ariaLabel: 'HTML code', spellcheck: false, value: store.get('code', '<h1>Hello Quadra</h1>') });
  const view = el('iframe', { title: 'Preview', sandbox: 'allow-scripts' });
  const run = () => { view.srcdoc = code.value; store.set('code', code.value); };
  body.append(btn('Run ▶', run), el('div', { className: 'code' }, code, view));
  run();
}};

const shell = APPS.terminal.open;
APPS.terminal = { name: 'Quadra Terminal', icon: '', open(body) {
  shell(body);
  const info = `quadra-os@system\n----------------\nOS: QuadraOS 1.4 (web)\nShell: Quadra shell\nCPU threads: ${navigator.hardwareConcurrency}\nResolution: ${innerWidth}x${innerHeight}`;
  const sw = el('div', { className: 'sw' }, ...['#e5484d', '#3ecf6e', '#f5c542', '#3b8cff', '#b06cf5', '#2fd4d4', '#eee'].map(c => el('i', { style: 'background:' + c })));
  const graph = el('canvas', { className: 'graph', width: 600, height: 56 });
  body.prepend(el('div', { className: 'neo' }, pic('logo'), el('div', {}, el('pre', { textContent: info }), sw)), graph);
  const x = graph.getContext('2d'), data = [];
  let frames = 0, from = performance.now();
  const tick = t => {
    if (!graph.isConnected) return;
    frames++;
    if (t - from > 500) {
      data.push(Math.min(60, frames * 1000 / (t - from))); if (data.length > 60) data.shift();
      frames = 0; from = t;
      x.clearRect(0, 0, 600, 56); x.strokeStyle = '#2fd4d4'; x.fillStyle = '#dff';
      x.beginPath(); data.forEach((v, i) => x.lineTo(i * 10, 56 - v * .7)); x.stroke();
      x.fillText(`Live UI frame rate: ${Math.round(data.at(-1))} FPS`, 4, 10);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}};

if (!store.get('v6')) {
  setWall('aurora');
  store.set('pinMenu', ['pc', 'terminal', 'browser', 'code', 'settings', 'files', 'notes', 'paint', 'video', 'calc']);
  store.set('v6', 1);
}

// Show app icons in the taskbar and search results
const decorate = box => new MutationObserver(() => [...box.children].forEach(n => {
  const id = Object.keys(APPS).find(k => APPS[k].name === n.textContent.trim());
  if (id && !n.querySelector('img')) { n.title = APPS[id].name; n.prepend(pic(id)); }
})).observe(box, { childList: true });
decorate(tasks); decorate(list);
q.placeholder = 'Search Quadra, apps, docs or web…';

const glass = el('select', { id: 'glass', ariaLabel: 'Glass mode' }, ...[['clear', 'Glassy'], ['frost', 'Glossy-Blurry'], ['full', 'Full Blur']].map(([value, textContent]) => el('option', { value, textContent })));
glass.value = document.body.dataset.glass;
glass.onchange = () => setGlass(glass.value);
$('#clock').before(glass);
$('#start').after(el('button', { id: 'find', textContent: '⌕', title: 'Search', onclick: () => toggleSpot(true) }));
