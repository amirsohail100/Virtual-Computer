// Desktop shortcuts: one straight column, left or right, user can add and remove
document.body.dataset.side = store.get('side', 'left');
const setSide = side => { document.body.dataset.side = side; store.set('side', side); };

document.addEventListener('DOMContentLoaded', () => {
  const column = $('#icons');
  let list = store.get('desk', ['pc', 'files', 'browser', 'notes', 'terminal', 'settings']);
  const picker = el('div', { className: 'panel picker', hidden: true });
  document.body.append(picker);
  const save = next => { list = next; store.set('desk', list); render(); };
  const add = id => { if (Object.hasOwn(APPS, id) && !list.includes(id)) save([...list, id]); };
  function render() {
    const icons = list.filter(id => Object.hasOwn(APPS, id)).map(id => {
      const b = el('button', { className: 'icon', title: APPS[id].name, draggable: true, onclick: () => openApp(id) }, pic(id), el('span', { textContent: APPS[id].name }));
      b.ondragstart = e => e.dataTransfer.setData('text/app', id);
      b.oncontextmenu = e => { e.preventDefault(); save(list.filter(x => x !== id)); toast(APPS[id].name + ' removed from desktop'); };
      return b;
    });
    const plus = el('button', { className: 'icon add', title: 'Add app to desktop', textContent: '＋' });
    plus.onclick = () => {
      const rest = Object.keys(APPS).filter(id => !list.includes(id));
      picker.replaceChildren(el('b', { textContent: 'Add to desktop' }), ...rest.map(id => el('button', { onclick: () => { add(id); picker.hidden = true; } }, pic(id), APPS[id].name)));
      picker.hidden = !picker.hidden;
    };
    column.replaceChildren(...icons, plus);
  }
  column.ondragover = e => { if (e.dataTransfer.types.includes('text/app')) e.preventDefault(); };
  column.ondrop = e => { e.preventDefault(); add(e.dataTransfer.getData('text/app')); };
  addEventListener('pointerdown', e => { if (!e.target.closest('.picker, .icon.add')) picker.hidden = true; });
  render();
});

const openSettings = APPS.settings.open;
APPS.settings.open = body => {
  openSettings(body);
  const page = body.querySelector('.page');
  body.querySelector('.nav').append(tool('Desktop', () => page.replaceChildren(el('h3', { textContent: 'Desktop' }),
    el('section', { className: 'card' }, el('b', { textContent: 'Icon column position' }),
      el('div', { className: 'chips' }, btn('Left', () => setSide('left')), btn('Right', () => setSide('right'))),
      'Use ＋ on the desktop to add an app. Right-click an icon to remove it.'))));
};
