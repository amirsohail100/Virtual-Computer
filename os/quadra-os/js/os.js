const $ = s => document.querySelector(s);
const desktop = $('#desktop'), tasks = $('#tasks'), menu = $('#menu');
let z = 10, count = 0;

function focusWin(win) {
  win.hidden = false;
  win.style.zIndex = ++z;
  [...tasks.children].forEach(t => t.classList.toggle('active', t.win === win));
}

function openApp(id) {
  const app = APPS[id];
  menu.hidden = true;
  const btn = (label, name) => el('button', { textContent: label, ariaLabel: name });
  const min = btn('—', 'Minimize'), max = btn('▢', 'Maximize'), close = btn('✕', 'Close');
  const bar = el('div', { className: 'title' }, el('span', { textContent: `${app.icon} ${app.name}` }), min, max, close);
  const body = el('div', { className: 'body' });
  const win = el('section', { className: 'win' }, bar, body);
  const offset = (count++ % 6) * 26;
  win.style.left = Math.min(110 + offset, Math.max(0, innerWidth - 480)) + 'px';
  win.style.top = 20 + offset + 'px';
  const task = el('button', { textContent: `${app.icon} ${app.name}` });
  task.win = win;
  task.onclick = () => (!win.hidden && task.classList.contains('active')) ? hide() : focusWin(win);
  const hide = () => { win.hidden = true; task.classList.remove('active'); };
  min.onclick = hide;
  max.onclick = () => win.classList.toggle('max');
  close.onclick = () => { win.remove(); task.remove(); };
  win.addEventListener('pointerdown', e => { if (!e.target.closest('.title button')) focusWin(win); });

  bar.onpointerdown = e => {
    if (e.target.closest('button') || win.classList.contains('max')) return;
    const dx = e.clientX - win.offsetLeft, dy = e.clientY - win.offsetTop;
    bar.setPointerCapture(e.pointerId);
    bar.onpointermove = m => {
      win.style.left = Math.min(Math.max(m.clientX - dx, 60 - win.offsetWidth), desktop.clientWidth - 60) + 'px';
      win.style.top = Math.min(Math.max(m.clientY - dy, 0), desktop.clientHeight - 36) + 'px';
    };
    bar.onpointerup = bar.onpointercancel = () => bar.onpointermove = null;
  };

  desktop.append(win);
  tasks.append(task);
  app.open(body);
  focusWin(win);
}

for (const [id, app] of Object.entries(APPS)) {
  const icon = el('button', { className: 'icon' }, el('b', { textContent: app.icon }), app.name);
  icon.onclick = () => openApp(id);
  $('#icons').append(icon);
  const item = el('button', { textContent: `${app.icon}  ${app.name}` });
  item.onclick = () => openApp(id);
  menu.append(item);
}

$('#start').onclick = () => menu.hidden = !menu.hidden;
document.addEventListener('pointerdown', e => { if (!e.target.closest('#menu, #start')) menu.hidden = true; });

const tick = () => $('#clock').innerText = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + '\n' + new Date().toLocaleDateString('en-IN');
tick();
setInterval(tick, 1000);
desktop.className = store.get('wall', '');
setTimeout(() => $('#boot').classList.add('done'), 1200);
