const videoId = u => u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/)?.[1];
const newTab = u => window.open(u, '_blank', 'noopener');

function webView(body, start) {
  const bar = el('input', { placeholder: start, ariaLabel: 'Address or search' });
  const frame = el('iframe', { className: 'web', title: 'Web page', allow: 'fullscreen; encrypted-media; picture-in-picture', referrerPolicy: 'strict-origin-when-cross-origin' });
  frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms allow-presentation');
  const note = el('small', { textContent: 'Paste a YouTube video link to play it here. Some sites block embedding: use New tab.' });
  let current = '';
  const go = () => {
    const t = bar.value.trim();
    if (!t) return;
    const id = videoId(t);
    if (!id && (t.includes(' ') || !t.includes('.'))) {
      const site = body.dataset.video ? 'https://www.youtube.com/results?search_query=' : 'https://www.google.com/search?q=';
      return newTab(site + encodeURIComponent(t));
    }
    let url;
    try { url = new URL(/^https?:\/\//i.test(t) ? t : 'https://' + t); } catch { return; }
    if (url.origin === location.origin) return;
    current = url.href;
    frame.src = id ? 'https://www.youtube-nocookie.com/embed/' + id : current;
  };
  bar.onkeydown = e => { if (e.key === 'Enter') go(); };
  body.append(el('div', { className: 'row' }, bar, btn('Go', go), btn('New tab', () => current && newTab(current))), note, frame);
}
APPS.browser = { name: 'Browser', icon: '', open: body => webView(body, 'Search Google or enter an address') };
APPS.video = { name: 'Video (YouTube)', icon: '', open: body => { body.dataset.video = 1; webView(body, 'Search YouTube or paste a video link'); } };

// Pinning and drag and drop
document.addEventListener('DOMContentLoaded', () => {
  const pins = { menu: store.get('pinMenu', ['pc', 'files', 'browser', 'video']), bar: store.get('pinBar', ['files', 'browser']) };
  const find = menu.querySelector('.find');
  const barBox = el('div', { id: 'pins' });
  tasks.before(barBox);

  const item = (id, cls = '', list) => {
    const b = el('button', { className: cls, draggable: true, title: APPS[id].name, onclick: () => openApp(id) }, tile(id), el('span', { textContent: APPS[id].name }));
    b.ondragstart = e => e.dataTransfer.setData('text/app', id);
    if (list) b.oncontextmenu = e => { e.preventDefault(); pins[list] = pins[list].filter(x => x !== id); render(); };
    return b;
  };
  function render() {
    store.set('pinMenu', pins.menu); store.set('pinBar', pins.bar);
    const known = list => pins[list].filter(id => Object.hasOwn(APPS, id));
    const pinned = el('div', { className: 'grid', id: 'pinned' }, ...known('menu').map(id => item(id, '', 'menu')));
    drop(pinned, 'menu');
    const all = el('div', { className: 'grid all', hidden: true }, ...Object.keys(APPS).map(id => item(id)));
    const recent = Object.keys(getFiles()).slice(-3).map(f => btn('📄 ' + f, () => { openApp('notes'); editor(tasks.lastChild.win.querySelector('.body'), f); }, 'recent'));
    const footer = el('footer', {}, el('span', { className: 'avatar', textContent: 'A' }), 'Amir Sohail',
      btn('⚙', () => openApp('settings')), btn('⏻', () => location.reload()));
    menu.replaceChildren(find, el('h3', { textContent: 'Pinned Apps' }), pinned, btn('All apps ›', () => all.hidden = !all.hidden, 'recent'), all,
      el('h3', { textContent: 'Recent Activities' }), ...recent, footer);
    barBox.replaceChildren(...known('bar').map(id => item(id, '', 'bar')));
  }
  function drop(target, list) {
    target.ondragover = e => { if (e.dataTransfer.types.includes('text/app')) e.preventDefault(); };
    target.ondrop = e => {
      e.preventDefault();
      const id = e.dataTransfer.getData('text/app');
      if (!Object.hasOwn(APPS, id)) return;
      const before = pins[list].filter(x => x !== id);
      const over = e.target.closest('button')?.title;
      const at = before.findIndex(x => APPS[x]?.name === over);
      before.splice(at < 0 ? before.length : at, 0, id);
      pins[list] = before;
      render();
    };
  }
  drop($('#taskbar'), 'bar');
  $('#start').ondragenter = () => menu.hidden = false;
  $('#icons').replaceChildren(...Object.keys(APPS).map(id => item(id, 'icon')));
  render();
});
