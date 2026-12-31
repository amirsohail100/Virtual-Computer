// Side dock: same glass style as the taskbar, one straight line, movable
let dock = store.get('dock', { side: store.get('side', 'left'), y: .5 });
const placeDock = () => {
  const column = $('#icons');
  document.body.dataset.side = dock.side;
  const room = desktop.clientHeight - column.offsetHeight;
  column.style.top = Math.max(6, Math.min(room - 6, dock.y * room)) + 'px';
};
const setDock = next => { dock = { ...dock, ...next }; store.set('dock', dock); placeDock(); };
const setSide = side => setDock({ side });

document.addEventListener('DOMContentLoaded', () => {
  const column = $('#icons');
  let list = store.get('desk', ['pc', 'files', 'browser', 'notes', 'terminal', 'settings']);
  const save = next => { list = next; store.set('desk', list); render(); };
  const appId = title => Object.keys(APPS).find(k => APPS[k].name === title);
  function render() {
    const grip = el('div', { className: 'dockgrip', title: 'Drag to move the dock' });
    grip.onpointerdown = e => {
      e.preventDefault(); grip.setPointerCapture(e.pointerId);
      const dx = e.clientX - column.offsetLeft, dy = e.clientY - column.offsetTop;
      column.classList.add('moving');
      grip.onpointermove = m => Object.assign(column.style, { left: m.clientX - dx + 'px', right: 'auto', top: m.clientY - dy + 'px' });
      grip.onpointerup = grip.onpointercancel = u => {
        grip.onpointermove = null; column.classList.remove('moving');
        const room = desktop.clientHeight - column.offsetHeight;
        const y = room > 0 ? Math.max(0, Math.min(1, (u.clientY - dy) / room)) : .5;
        column.style.left = column.style.right = '';
        setDock({ side: u.clientX > innerWidth / 2 ? 'right' : 'left', y });
      };
    };
    column.replaceChildren(grip, ...list.filter(id => Object.hasOwn(APPS, id)).map(id => {
      const b = el('button', { className: 'icon', title: APPS[id].name, draggable: true, onclick: () => openApp(id) }, pic(id));
      b.ondragstart = e => e.dataTransfer.setData('text/app', id);
      b.oncontextmenu = e => { e.preventDefault(); e.stopPropagation(); save(list.filter(x => x !== id)); toast(APPS[id].name + ' removed from dock'); };
      return b;
    }));
    placeDock();
  }
  column.ondragover = e => { if (e.dataTransfer.types.includes('text/app')) e.preventDefault(); };
  column.ondrop = e => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/app');
    if (!Object.hasOwn(APPS, id)) return;
    const next = list.filter(x => x !== id);
    const at = next.indexOf(appId(e.target.closest('button')?.title));
    next.splice(at < 0 ? next.length : at, 0, id);
    save(next);
  };
  // running apps on the taskbar can be dragged to the dock too
  new MutationObserver(() => [...tasks.children].forEach(t => {
    t.draggable = true;
    t.ondragstart = e => e.dataTransfer.setData('text/app', appId(t.title) ?? '');
  })).observe(tasks, { childList: true });
  addEventListener('resize', placeDock);
  render();
});

const openSettings = APPS.settings.open;
APPS.settings.open = body => {
  openSettings(body);
  const page = body.querySelector('.page');
  body.querySelector('.nav').append(tool('Desktop', () => page.replaceChildren(el('h3', { textContent: 'Desktop' }),
    el('section', { className: 'card' }, el('b', { textContent: 'Side dock position' }),
      el('div', { className: 'chips' }, btn('Left', () => setSide('left')), btn('Right', () => setSide('right')), btn('Center', () => setDock({ y: .5 }))),
      'Drag the small handle to move the dock. Drag apps onto it to add them. Right-click an icon to remove it.'))));
};
